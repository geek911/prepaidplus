import UserRequest from "../data/models/user-request.model";

export default class LoginUseCase {
    constructor(app) {
        this.app = app;
    }

    async execute(userRequest) {
        if (!(userRequest instanceof UserRequest)) {
            throw new Error("Please use the request model");
        }

        return false;
    }
}
