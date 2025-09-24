import store from "../../../js/store";

/**
 * Use Case: Verify Login
 * Checks if user is authenticated
 */
export default class VerifyLoginUseCase {
    /**
     * Executes verification
     * @returns {Promise<boolean>}
     */
    async execute() {
        return store.getters.isLoggedIn.value;
    }
}
