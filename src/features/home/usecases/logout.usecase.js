export default class LogoutUseCase {
    constructor(app) {
        this.app = app;
    }

    async execute() {
        return true;
    }
}
