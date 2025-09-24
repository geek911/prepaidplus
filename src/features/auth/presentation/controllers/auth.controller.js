import EventService from "../../../shared/services/event.service";
import FormUtil from "../../../shared/utils/form.util";
import UserRequest from "../../data/models/user-request.model";
import LoginUseCase from "../../usecases/login.usecase";
import LogoutUseCase from "../../usecases/logout.usecase";
import VerifyLoginUseCase from "../../usecases/verify-auth.usecase";

export default class AuthController {
    constructor(app) {
        this.app = app;
        this.init();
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
            console.debug("AuthController: verifying login status...");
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
                document.body.appendChild(el);
            }
            el.textContent = `Auth: ${text}`;
        } catch (err) {
            // ignore DOM errors
            console.error("AuthController.updateStatus failed:", err);
        }
    }

    async handleClickEvents(e) {
        if (e.target.id === "login-action") {
            await this.loginUserToAccount();
        }
        if (e.target.id === "home-action-logout") {
            await this.logUserOut();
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
        const success = await new LoginUseCase(this.app).execute(userRequest);
        preloader.close();
        if (success) {
            this.closeLoginScreen();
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

    showLoginScreen() {
        this.app.loginScreen.open("#login-screen", false);
    }

    closeLoginScreen() {
        this.app.loginScreen.close("#login-screen", false);
    }
}
