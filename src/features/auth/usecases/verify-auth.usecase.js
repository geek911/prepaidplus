import store from "../../../boostrap/store";

/**
 * Use Case: Verify Login
 * Ensures store is hydrated and returns current login status
 */
export default class VerifyLoginUseCase {
    constructor(app) {
        this.app = app;
    }

    /**
     * Executes verification of login state
     * @returns {Promise<boolean>}
     */
    async execute() {
        // Ensure store is hydrated from localStorage
        store.dispatch("hydrate");
        // Framework7 store getters can be functions or reactive objects.
        const g = store.getters.isLoggedIn;
        try {
            if (typeof g === "function") {
                return !!g();
            }
            if (g && typeof g === "object" && "value" in g) {
                return !!g.value;
            }
            return !!g;
        } catch {
            return false;
        }
    }
}
