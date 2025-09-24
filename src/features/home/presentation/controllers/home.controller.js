import EventService from "../../../shared/services/event.service";
import FormUtil from "../../../shared/utils/form.util";
import UserRequest from "../../../auth/data/models/user-request.model";
import LoginUseCase from "../../../auth/usecases/login.usecase";
import LogoutUseCase from "../../../auth/usecases/logout.usecase";
import VerifyLoginUseCase from "../../../auth/usecases/verify-auth.usecase";

/**
 * Controller class responsible for managing the Welcome page and its interactions.
 */
export default class HomeController {
    /**
     * Initializes the HomeController with the app object and sets up event listeners.
     *
     * @param {Object} app The application object used in the controller.
     */
    constructor(app) {
        this.app = app;
        // Bind handlers so they can be removed later if needed
        this._onPageInit = (e) => this.handlePageInit(e);
        this._onClick = (e) => this.handleClickEvents(e);

        // Use the shared EventService singleton
        this.eventService = EventService;

        // Bound event handlers for custom events
        this._onVerifyAuth = (e) => this.handleVerifyEvent(e);
        this._onLogoutEvent = (e) => this.handleLogoutEvent(e);

        this.init();
    }

    /**
     * Initializes event listeners for page initialization and click events.
     *
     * @private
     */
    init() {
        document.addEventListener("page:init", this._onPageInit);
        document.addEventListener("click", this._onClick);
        // Register EventService listeners
        this.eventService.addEventListener("verify-auth", this._onVerifyAuth);
        this.eventService.addEventListener("logout", this._onLogoutEvent);
    }

    /**
     * Handle a custom `verify-auth` event. This will trigger a verification of the login state
     * and open the login screen when the user is not authenticated.
     */
    async handleVerifyEvent() {
        const isLoggedIn = await this.isUserLoggedIn();
        if (!isLoggedIn) {
            this.showLoginScreen();
        }
    }

    /**
     * Handle a custom `logout` event emitted elsewhere in the application.
     */
    async handleLogoutEvent() {
        await this.confirmLogout();
    }

    /**
     * Remove registered event listeners and DOM listeners.
     */
    destroy() {
        document.removeEventListener("page:init", this._onPageInit);
        document.removeEventListener("click", this._onClick);
        if (this.eventService) {
            this.eventService.removeEventListener(
                "verify-auth",
                this._onVerifyAuth
            );
            this.eventService.removeEventListener(
                "logout",
                this._onLogoutEvent
            );
        }
    }

    /**
     * Handles the page initialization event and processes actions based on the page name.
     *
     * @param {Event} e The page initialization event.
     * @returns {Promise<void>} A promise that resolves when the page handling is complete.
     */
    async handlePageInit(e) {
        const page = e.detail;

        if (page.name === "home") {
            await this.handleHomePage();
        }
    }

    /**
     * Handles click events on the page, triggering actions based on the clicked element.
     *
     * @param {Event} e The click event.
     * @returns {Promise<void>} A promise that resolves when the click handling is complete.
     */
    async handleClickEvents(e) {
        // Use closest to handle clicks on child elements (icon/span inside button)
        const loginTarget = e?.target?.closest?.("#login-action");
        if (loginTarget) {
            await this.loginUserToAccount();
            return;
        }

        const logoutBtn = e?.target?.closest?.("#home-action-logout");
        if (logoutBtn) {
            await this.confirmLogout(logoutBtn);
            return;
        }
    }

    /**
     * Prompt the user for logout confirmation and perform logout if confirmed.
     * @param {Element} sourceEl The element that triggered the logout (used to disable while processing)
     */
    async confirmLogout(sourceEl) {
        const doLogout = async () => {
            // disable the button while processing
            try {
                if (sourceEl && typeof sourceEl.setAttribute === "function") {
                    sourceEl.setAttribute("disabled", "disabled");
                }
                const preloader = this.app?.dialog?.preloader
                    ? this.app.dialog.preloader("Logging out...")
                    : null;

                await this.logUserOut();

                if (preloader && preloader.close) preloader.close();

                // Show login screen after logout
                this.showLoginScreen();

                // optional notification
                try {
                    this.app?.notification
                        ?.create?.({
                            title: "Logged out",
                            text: "You have been logged out successfully.",
                            closeTimeout: 2500,
                        })
                        ?.open();
                } catch {
                    // ignore notification failures
                }
            } catch {
                // ensure any preloader is closed and button re-enabled
                try {
                    this.app?.dialog?.close();
                } catch {
                    // ignore
                }
            } finally {
                if (
                    sourceEl &&
                    typeof sourceEl.removeAttribute === "function"
                ) {
                    sourceEl.removeAttribute("disabled");
                }
            }
        };

        // Use Framework7 dialog.confirm when available, otherwise fall back to window.confirm
        if (
            this.app &&
            this.app.dialog &&
            typeof this.app.dialog.confirm === "function"
        ) {
            try {
                this.app.dialog.confirm(
                    "Are you sure you want to log out?",
                    "Confirm Logout",
                    async () => {
                        await doLogout();
                    }
                );
            } catch {
                // fallback
                if (window.confirm("Are you sure you want to log out?")) {
                    await doLogout();
                }
            }
        } else {
            if (window.confirm("Are you sure you want to log out?")) {
                await doLogout();
            }
        }
    }

    /**
     * Manages the state of the Welcome page based on device pairing and user login status.
     *
     * @returns {Promise<void>} A promise that resolves when the home page handling is complete.
     */
    async handleHomePage() {
        const isLoggedIn = await this.isUserLoggedIn();
        if (isLoggedIn) return;
        this.showLoginScreen();
    }

    /**
     * Logs the user into their account by executing the login process.
     *
     * This function retrieves the user ID and password from the DOM, creates a
     * data object to send, and then calls the `LoginUserUseCase` to handle the login.
     *
     * @returns {Promise<void>} A promise that resolves when the login process is complete.
     * @throws {Error} Throws an error if the login process fails.
     */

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
            // Redirect to home page
            this.closeLoginScreen();
        } else {
            // Login failed → show notification
            this.app.notification
                .create({
                    // fallback
                    text: "Invalid email or password. Please try again.",
                    closeTimeout: 3000, // auto close after 3s
                })
                .open();
        }
    }

    /**
     * Logs out the current user by executing the LogoutUserUseCase.
     *
     * @async
     * @returns {Promise<void>} A promise that resolves when the user is logged out.
     */
    async logUserOut() {
        await new LogoutUseCase(this.app).execute();
    }

    /**
     * Checks if the user is logged in. Placeholder function for login logic.
     *
     * @returns {Promise<boolean>} A promise that resolves to true if the user is logged in, false otherwise.
     */
    async isUserLoggedIn() {
        // Pass app to the use case in case it needs access to app-level services
        return await new VerifyLoginUseCase(this.app).execute();
    }

    /**
     * Displays the login screen.
     */
    showLoginScreen() {
        try {
            this.app.loginScreen.open("#login-screen", false);
        } catch {
            // fail gracefully in tests or when loginScreen API is unavailable
            // fall back to DOM-based visibility handled elsewhere
            // no-op
        }
    }

    /**
     * Closes the login screen.
     */
    closeLoginScreen() {
        try {
            this.app.loginScreen.close("#login-screen", false);
        } catch {
            // no-op
        }
    }
}
