import UserRepository from "../data/repository/user.repository.js";

/**
 * Get All Users Use Case
 */
export class GetAllUsersUseCase {
    constructor() {
        this.userRepository = new UserRepository();
    }

    /**
     * Execute the use case
     * @returns {Promise<UserModel[]>} Array of users
     */
    async execute() {
        return await this.userRepository.getAllUsers();
    }
}

/**
 * Get User By ID Use Case
 */
export class GetUserByIdUseCase {
    constructor() {
        this.userRepository = new UserRepository();
    }

    /**
     * Execute the use case
     * @param {string} id - User ID
     * @returns {Promise<UserModel|null>} User or null
     */
    async execute(id) {
        if (!id) {
            throw new Error("User ID is required");
        }
        return await this.userRepository.getUserById(id);
    }
}

/**
 * Create User Use Case
 */
export class CreateUserUseCase {
    constructor() {
        this.userRepository = new UserRepository();
    }

    /**
     * Execute the use case
     * @param {Object} userData - User data
     * @returns {Promise<UserModel>} Created user
     */
    async execute(userData) {
        if (!userData) {
            throw new Error("User data is required");
        }
        return await this.userRepository.createUser(userData);
    }
}

/**
 * Update User Use Case
 */
export class UpdateUserUseCase {
    constructor() {
        this.userRepository = new UserRepository();
    }

    /**
     * Execute the use case
     * @param {string} id - User ID
     * @param {Object} userData - Updated user data
     * @returns {Promise<UserModel>} Updated user
     */
    async execute(id, userData) {
        if (!id) {
            throw new Error("User ID is required");
        }
        if (!userData) {
            throw new Error("User data is required");
        }
        return await this.userRepository.updateUser(id, userData);
    }
}

/**
 * Delete User Use Case
 */
export class DeleteUserUseCase {
    constructor() {
        this.userRepository = new UserRepository();
    }

    /**
     * Execute the use case
     * @param {string} id - User ID
     * @returns {Promise<boolean>} Success status
     */
    async execute(id) {
        if (!id) {
            throw new Error("User ID is required");
        }
        return await this.userRepository.deleteUser(id);
    }
}
