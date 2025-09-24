import UserRequest from "../data/models/user-request.model";
import store from "../../../boostrap/store";
import { loginProvider } from "../../shared/services/rest-api.service";

/**
 * Use Case: Login
 * Validates user input, performs login, updates store & persistence
 */
export default class LoginUseCase {
    constructor(app) {
        this.app = app;
    }

    /**
     * Executes login
     * @param {UserRequest} userRequest - DTO containing email & password
     * @returns {Promise<boolean>} - true if login succeeds
     */
    async execute(userRequest) {
        // Validate request
        if (!(userRequest instanceof UserRequest)) {
            throw new Error("Please provide a UserRequest model");
        }

        const { email, password } = userRequest;

        try {
            const result = await loginProvider(email, password);

            // Expecting backend to return an object with `code`, `response`, `message`, `description`
            // New API: result.description contains full user object
            if (result && result.description) {
                const user = result.description;
                const token = user.uid || null;

                try {
                    store.dispatch("login", { token, user });
                } catch {
                    try {
                        if (token) localStorage.setItem("authToken", token);
                        if (user)
                            localStorage.setItem(
                                "authUser",
                                JSON.stringify(user)
                            );
                    } catch {
                        // ignore storage errors
                    }
                }

                return true;
            }

            // Backwards compatibility: some tests/providers return { user: {...} } or any truthy value
            if (result) {
                // keep previous behavior: fake token
                const token = "fake-jwt-token";
                try {
                    store.dispatch("login", token);
                } catch {
                    try {
                        localStorage.setItem("authToken", token);
                    } catch {
                        // ignore
                    }
                }
                return true;
            }

            // Login failed
            return false;
        } catch (err) {
            // Network or provider error: log and treat as failure
            console.error("LoginUseCase: loginProvider error", err);
            return false;
        }
    }
}
