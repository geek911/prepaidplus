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

            if (result) {
                // Fake token (replace with API response)
                const token = "fake-jwt-token";

                // Update store & localStorage
                store.dispatch("login", token);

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
