import { forgotPasswordProvider } from "../../shared/services/rest-api.service";
/**
 * Use Case: Forgot Password
 * Sends a forgot-password request to the backend for the provided email
 */
export default class ForgotPasswordUseCase {
    constructor(app) {
        this.app = app;
    }

    /**
     * Executes the forgot-password flow
     * @param {string} email
     * @returns {Promise<boolean>} true if request accepted
     */
    async execute(email, options = {}) {
        if (!email || typeof email !== "string") {
            throw new Error("Email is required for forgot password");
        }

        try {
            // call provider
            const res = await forgotPasswordProvider(email, options);

            // Normalize success: presence of code or status 200 in response.data
            if (!res) return false;

            // Backend might return { code: '0', response: 'Successful', message: '...' }
            if (
                res.status === 200 ||
                res.code === "0" ||
                res.response === "Successful"
            ) {
                return true;
            }

            return false;
        } catch (err) {
            // If aborted or network error, log and return false
            console.error("ForgotPasswordUseCase error:", err);
            return false;
        }
    }
}
