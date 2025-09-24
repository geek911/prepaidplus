import store from "../../../js/store";

/**
 * Use Case: Logout
 * Clears authentication state & persistence
 */
export default class LogoutUseCase {
    constructor(app) {
        this.app = app;
    }

    /**
     * Executes logout
     * @returns {Promise<boolean>}
     */
    async execute() {
        store.dispatch("logout");
        return true;
    }
}
