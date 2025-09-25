import EventService from "../../../shared/services/event.service";
import FormUtil from "../../../shared/utils/form.util";
import UserRequest from "../../data/models/user-request.model";
import LoginUseCase from "../../usecases/login.usecase";
import LogoutUseCase from "../../usecases/logout.usecase";
import VerifyLoginUseCase from "../../usecases/verify-auth.usecase";
import ForgotPasswordUseCase from "../../usecases/forgot-password.usecase";
import { loadTemplate, injectCSS, renderTemplate } from "../../../shared/utils/template-loader.js";

export default class AuthController {
    constructor(app) {
        this.app = app;
        this.overlayTemplate = null;
        this.statusBannerTemplate = null;
        this.initializeTemplates();
        this.init();
    }

    /**
     * Initialize templates
     */
    initializeTemplates() {
        try {
            this.overlayTemplate = loadTemplate('./features/auth/presentation/templates/auth-overlay.f7');
            this.statusBannerTemplate = loadTemplate('./features/auth/presentation/templates/auth-status-banner.f7');

            // Inject CSS
            if (this.overlayTemplate.css) {
                injectCSS(this.overlayTemplate.css, 'auth-overlay-styles');
            }
            if (this.statusBannerTemplate.css) {
                injectCSS(this.statusBannerTemplate.css, 'auth-status-banner-styles');
            }
        } catch (error) {
            console.error('Error loading auth templates:', error);
        }
    }

    init() {
        console.debug("AuthController: init");
        document.addEventListener(
            "page:init",
            async (e) => await this.handlePageInit(e)
        );
        document.addEventListener(
            "click",
            async (e) => await this.handleClickEvents(e)
        );
        EventService.addEventListener(
            "logout",
            async () => await this.logUserOut()
        );

        // Ensure we show login if the user is not authenticated
        // Wait for DOM readiness to increase chance the login-screen element
        // and Framework7 APIs are available.
        if (
            document.readyState === "complete" ||
            document.readyState === "interactive"
        ) {
            console.debug("AuthController: DOM ready, checking auth");
            this.ensureAuth();
        } else {
            console.debug(
                "AuthController: waiting for DOMContentLoaded to check auth"
            );
            document.addEventListener("DOMContentLoaded", () =>
                this.ensureAuth()
            );
        }

        // Final fallback: ensure we try again shortly after init in case timing
        // issues prevent the earlier checks from working.
        setTimeout(() => {
            try {
                console.debug(
                    "AuthController: fallback timeout calling ensureAuth"
                );
                this.ensureAuth();
            } catch (err) {
                console.error(
                    "AuthController: fallback ensureAuth failed",
                    err
                );
            }
        }, 500);
    }

    async handlePageInit() {
        // no-op for now; kept for future auth pages
        return;
    }

    async ensureAuth() {
        try {

            const loggedIn = await this.isUserLoggedIn();
            console.debug("AuthController: isUserLoggedIn ->", loggedIn);
            if (!loggedIn) {
                // Attempt to open login screen; the Framework7 loginScreen API
                // may not be ready at the exact moment this controller runs,
                // so retry a few times with small delays.
                this.updateStatus("Not logged in — opening login screen...");
                await this.openLoginScreenWhenReady();
            }
        } catch (err) {
            // If any error occurs during verification, show login as a safe default
            console.error("Auth verification failed:", err);
            await this.openLoginScreenWhenReady();
        }
    }

    async openLoginScreenWhenReady(retries = 5, delayMs = 200) {
        for (let i = 0; i < retries; i++) {
            try {
                if (
                    this.app &&
                    this.app.loginScreen &&
                    typeof this.app.loginScreen.open === "function"
                ) {
                    // open the login screen and return
                    this.app.loginScreen.open("#login-screen", false);
                    console.log("AuthController: opened login screen");
                    return;
                }
            } catch (err) {
                // swallow and retry
                console.warn(
                    "AuthController: loginScreen not ready, retrying...",
                    err
                );
            }
            // wait
            await new Promise((res) => setTimeout(res, delayMs));
        }
        console.error(
            "AuthController: failed to open login screen after retries"
        );
        this.updateStatus("Failed to open via Framework7 API — using fallback");
        // Fallback: directly move the login-screen element to document.body and style
        // it as a fixed, topmost overlay so it's visible and interactive.
        try {
            const el = document.getElementById("login-screen");
            if (el) {
                // Detach and re-attach the element directly under body to avoid z-index issues
                const clone = el.cloneNode(true);
                // Style the cloned container to full screen and topmost
                clone.style.position = "fixed";
                clone.style.left = "0";
                clone.style.top = "0";
                clone.style.width = "100%";
                clone.style.height = "100%";
                clone.style.zIndex = "2147483647"; // max z-index
                clone.id = "login-screen-clone";

                // Remove any previous clone
                const prev = document.getElementById("login-screen-clone");
                if (prev) prev.remove();

                document.body.appendChild(clone);

                // Ensure overlay behind the cloned login screen
                let overlay = document.getElementById("auth-login-overlay");
                if (!overlay) {
                    if (this.overlayTemplate && this.overlayTemplate.html) {
                        const tempDiv = document.createElement('div');
                        tempDiv.innerHTML = this.overlayTemplate.html;
                        overlay = tempDiv.firstElementChild;
                    } else {
                        // Fallback to inline creation
                        overlay = document.createElement("div");
                        overlay.id = "auth-login-overlay";
                        overlay.style.position = "fixed";
                        overlay.style.left = "0";
                        overlay.style.top = "0";
                        overlay.style.width = "100%";
                        overlay.style.height = "100%";
                        overlay.style.background = "rgba(0,0,0,0.5)";
                        overlay.style.zIndex = "2147483646";
                    }
                }
                // attach overlay if not present
                if (!document.getElementById("auth-login-overlay")) {
                    document.body.appendChild(overlay);
                }

                console.debug(
                    "AuthController fallback: cloned login screen appended to body"
                );
                this.updateStatus("Login screen shown (fallback clone)");
            }
        } catch (err) {
            console.error("AuthController fallback to show login failed:", err);
            this.updateStatus("Fallback to show login failed — check console");
        }
    }

    updateStatus(text) {
        try {
            let el = document.getElementById("auth-status-banner");
            if (!el) {
                if (this.statusBannerTemplate && this.statusBannerTemplate.html) {
                    const renderedBanner = renderTemplate(this.statusBannerTemplate.html, {
                        statusText: `Auth: ${text}`
                    });
                    const tempDiv = document.createElement('div');
                    tempDiv.innerHTML = renderedBanner;
                    el = tempDiv.firstElementChild;
                } else {
                    // Fallback to inline creation
                    el = document.createElement("div");
                    el.id = "auth-status-banner";
                    el.style.position = "fixed";
                    el.style.right = "12px";
                    el.style.top = "12px";
                    el.style.padding = "8px 12px";
                    el.style.background = "rgba(0,0,0,0.7)";
                    el.style.color = "#fff";
                    el.style.zIndex = "2147483648";
                    el.style.borderRadius = "4px";
                    el.style.fontSize = "12px";
                    el.textContent = `Auth: ${text}`;
                }
                document.body.appendChild(el);
            } else {
                el.textContent = `Auth: ${text}`;
            }
        } catch (err) {
            // ignore DOM errors
            console.error("AuthController.updateStatus failed:", err);
        }
    }

    async handleClickEvents(e) {
        // Use closest() so clicks on inner elements are captured
        const loginBtn = e.target.closest && e.target.closest("#login-action");
        const logoutBtn =
            e.target.closest && e.target.closest("#home-action-logout");
        const forgotBtn =
            e.target.closest && e.target.closest("#forgot-password-action");

        if (loginBtn) {
            e.preventDefault && e.preventDefault();
            await this.loginUserToAccount();
            return;
        }

        if (logoutBtn) {
            e.preventDefault && e.preventDefault();
            await this.logUserOut();
            return;
        }

        if (forgotBtn) {
            e.preventDefault && e.preventDefault();
            await this.handleForgotPassword();
            return;
        }
    }

    async loginUserToAccount() {
        const email = FormUtil.getInputValue('input[name="email"]');
        const password = FormUtil.getInputValue(
            'input[name="password"]',
            false
        );
        const userRequest = new UserRequest(email, password);
        const preloader = this.app.dialog.preloader("Please wait...");
        let success = false;
        try {
            success = await new LoginUseCase(this.app).execute(userRequest);
        } catch (err) {
            // On error, ensure the preloader and login dialog are closed
            try {
                if (preloader && typeof preloader.close === "function")
                    preloader.close();
            } catch {
                // ignore
            }
            try {
                this.closeLoginScreen();
            } catch {
                // ignore
            }
            console.error("Login error:", err);
            try {
                this.app.notification
                    .create({
                        title: "Login Error",
                        text: "An error occurred while attempting to login. Please try again.",
                        closeTimeout: 4000,
                    })
                    .open();
            } catch {
                // ignore
            }
            return;
        } finally {
            try {
                if (preloader && typeof preloader.close === "function")
                    preloader.close();
            } catch {
                // ignore
            }
        }

        if (success) {
            try {
                this.closeLoginScreen();
            } catch {
                // ignore
            }
        } else {
            this.app.notification
                .create({
                    title: "Login Failed",
                    text: "Invalid email or password. Please try again.",
                    closeTimeout: 3000,
                })
                .open();
        }
    }

    async logUserOut() {
        await new LogoutUseCase(this.app).execute();
    }

    async isUserLoggedIn() {
        return await new VerifyLoginUseCase().execute();
    }

    async handleForgotPassword() {
        try {
            // Prefer using the email field if filled
            let email = FormUtil.getInputValue('input[name="email"]');

            // If no email in form, show a larger input dialog (if available)
            if (!email) {
                if (
                    this.app &&
                    this.app.dialog &&
                    typeof this.app.dialog.create === "function"
                ) {
                    email = await new Promise((resolve) => {
                        const dialog = this.app.dialog.create({
                            title: "Reset password",
                            content:
                                '<div class="list"><ul><li class="item-content item-input"><div class="item-inner"><div class="item-input-wrap"><input type="email" id="forgot-email-input" placeholder="Email" /></div></div></li></ul></div>',
                            buttons: [
                                {
                                    text: "Cancel",
                                    onClick: () => {
                                        resolve(null);
                                    },
                                },
                                {
                                    text: "Request",
                                    bold: true,
                                    onClick: () => {
                                        const v =
                                            document.getElementById(
                                                "forgot-email-input"
                                            );
                                        resolve(
                                            v && v.value ? v.value.trim() : null
                                        );
                                    },
                                },
                            ],
                        });

                        dialog.open();
                    });
                } else if (
                    this.app &&
                    this.app.dialog &&
                    typeof this.app.dialog.prompt === "function"
                ) {
                    email = await new Promise((resolve) => {
                        this.app.dialog.prompt(
                            "Enter your account email:",
                            (value) => {
                                resolve(value);
                            }
                        );
                    });
                } else {
                    email = window.prompt("Enter your account email:");
                }
            }

            if (!email) {
                // user cancelled or empty
                return;
            }

            // Show a cancelable requesting dialog with a message update if it runs long
            let canceled = false;
            let longTimeout = null;
            let requestDialog = null;
            // create abort controller so user can cancel the network request
            let abortController = null;

            if (
                this.app &&
                this.app.dialog &&
                typeof this.app.dialog.create === "function"
            ) {
                requestDialog = this.app.dialog.create({
                    title: "Requesting password reset",
                    content:
                        '<div class="preloader"></div><div class="dialog-message" id="forgot-dialog-msg">Requesting password reset...</div>',
                    buttons: [
                        {
                            text: "Cancel",
                            onClick: () => {
                                canceled = true;
                                try {
                                    requestDialog.close();
                                } catch {
                                    // ignore
                                }
                                try {
                                    if (abortController)
                                        abortController.abort();
                                } catch {
                                    // ignore abort errors
                                }
                            },
                        },
                    ],
                });
                requestDialog.open();

                // If it's still running after 4s, update message to inform user
                longTimeout = setTimeout(() => {
                    try {
                        const msg =
                            requestDialog.el.querySelector(
                                "#forgot-dialog-msg"
                            );
                        if (msg)
                            msg.textContent =
                                "Still working — this may take a few more seconds.";
                    } catch {
                        // ignore DOM errors
                    }
                }, 4000);
            } else {
                // fallback preloader
                try {
                    requestDialog =
                        this.app &&
                        this.app.dialog &&
                        this.app.dialog.preloader(
                            "Requesting password reset..."
                        );
                } catch {
                    // ignore
                }
            }

            // create and pass abort signal
            try {
                abortController = new AbortController();
            } catch {
                abortController = null;
            }

            let ok = false;
            try {
                ok = await new ForgotPasswordUseCase(this.app).execute(email, {
                    signal: abortController
                        ? abortController.signal
                        : undefined,
                });
            } catch (err) {
                // ensure cleanup on error
                if (longTimeout) clearTimeout(longTimeout);
                try {
                    if (
                        requestDialog &&
                        typeof requestDialog.close === "function"
                    )
                        requestDialog.close();
                } catch {
                    // ignore
                }
                try {
                    if (abortController) abortController.abort();
                } catch {
                    // ignore
                }
                console.error("Forgot password request error:", err);
                try {
                    this.app.notification
                        .create({
                            title: "Error",
                            text: "An error occurred while requesting password reset.",
                            closeTimeout: 4000,
                        })
                        .open();
                } catch {
                    // ignore
                }
                return;
            }

            if (longTimeout) clearTimeout(longTimeout);
            try {
                if (requestDialog && typeof requestDialog.close === "function")
                    requestDialog.close();
            } catch {
                // ignore close errors
            }

            if (canceled) {
                this.app.notification
                    .create({
                        title: "Cancelled",
                        text: "Password reset request was cancelled.",
                        closeTimeout: 3000,
                    })
                    .open();
                return;
            }

            if (ok) {
                this.app.notification
                    .create({
                        title: "Password Reset",
                        text: "If the email exists, a password reset link or instructions were sent.",
                        closeTimeout: 5000,
                    })
                    .open();
            } else {
                this.app.notification
                    .create({
                        title: "Password Reset",
                        text: "Unable to process the request. Please try again or contact support.",
                        closeTimeout: 5000,
                    })
                    .open();
            }
        } catch (err) {
            console.error("Forgot password failed:", err);
            try {
                this.app.notification
                    .create({
                        title: "Error",
                        text: "An error occurred while requesting password reset.",
                        closeTimeout: 5000,
                    })
                    .open();
            } catch {
                /* ignore notification errors */
            }
        }
    }

    showLoginScreen() {
        this.app.loginScreen.open("#login-screen", false);
    }

    closeLoginScreen() {
        this.app.loginScreen.close("#login-screen", false);
    }
}
