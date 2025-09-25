import UserModel from "../models/user.model.js";

/**
 * User Repository for API operations
 */
export default class UserRepository {
    /**
     * Constructor
     */
    constructor() {
        this.baseUrl = "/api/v3/users";
        // Temporary in-memory storage for demo purposes
        this.users = this.getSampleUsers();
    }

    /**
     * Returns the request URL of the API endpoint.
     *
     * @param {string} endpoint - Specific endpoint
     * @returns {string} The URL string of the endpoint.
     */
    getRequestUrl(endpoint = "") {
        return `${this.baseUrl}${endpoint}`;
    }

    /**
     * Get all users
     * @returns {Promise<UserModel[]>} Array of users
     */
    async getAllUsers() {
        try {
            // In a real app, this would be an API call
            // const response = await fetch(this.getRequestUrl());
            // const data = await response.json();

            // For now, return sample data
            return this.users.map((user) => new UserModel(user));
        } catch (error) {
            console.error("Error fetching users:", error);
            throw new Error("Failed to fetch users");
        }
    }

    /**
     * Get user by ID
     * @param {string} id - User ID
     * @returns {Promise<UserModel|null>} User or null if not found
     */
    async getUserById(id) {
        try {
            const user = this.users.find((u) => u.id === id);
            return user ? new UserModel(user) : null;
        } catch (error) {
            console.error("Error fetching user:", error);
            throw new Error("Failed to fetch user");
        }
    }

    /**
     * Create a new user
     * @param {UserModel} user - User to create
     * @returns {Promise<UserModel>} Created user
     */
    async createUser(user) {
        try {
            const validation = user.validate();
            if (!validation.isValid) {
                throw new Error(validation.errors.join(", "));
            }

            // Check if email already exists
            const existingUser = this.users.find((u) => u.email === user.email);
            if (existingUser) {
                throw new Error("User with this email already exists");
            }

            const newUser = new UserModel({
                ...user.toJSON(),
                id: user.generateId(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            });

            this.users.push(newUser.toJSON());

            // In a real app, this would be:
            // const response = await fetch(this.getRequestUrl(), {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(this.dataToPayload(newUser))
            // });

            return newUser;
        } catch (error) {
            console.error("Error creating user:", error);
            throw error;
        }
    }

    /**
     * Update an existing user
     * @param {string} id - User ID
     * @param {UserModel} userData - Updated user data
     * @returns {Promise<UserModel>} Updated user
     */
    async updateUser(id, userData) {
        try {
            const userIndex = this.users.findIndex((u) => u.id === id);
            if (userIndex === -1) {
                throw new Error("User not found");
            }

            const updatedUser = new UserModel({
                ...this.users[userIndex],
                ...userData.toJSON(),
                id: id, // Preserve original ID
                updatedAt: new Date().toISOString(),
            });

            const validation = updatedUser.validate();
            if (!validation.isValid) {
                throw new Error(validation.errors.join(", "));
            }

            // Check if email already exists (excluding current user)
            const existingUser = this.users.find(
                (u) => u.email === updatedUser.email && u.id !== id
            );
            if (existingUser) {
                throw new Error("User with this email already exists");
            }

            this.users[userIndex] = updatedUser.toJSON();

            return updatedUser;
        } catch (error) {
            console.error("Error updating user:", error);
            throw error;
        }
    }

    /**
     * Delete a user
     * @param {string} id - User ID
     * @returns {Promise<boolean>} Success status
     */
    async deleteUser(id) {
        try {
            const userIndex = this.users.findIndex((u) => u.id === id);
            if (userIndex === -1) {
                throw new Error("User not found");
            }

            this.users.splice(userIndex, 1);

            // In a real app:
            // const response = await fetch(this.getRequestUrl(`/${id}`), {
            //     method: 'DELETE'
            // });

            return true;
        } catch (error) {
            console.error("Error deleting user:", error);
            throw error;
        }
    }

    /**
     * Prepares data to a payload format for the backend API.
     *
     * @param {UserModel} user - User data to be sent in the request.
     * @returns {Object} The formatted payload.
     */
    dataToPayload(user) {
        return {
            data: JSON.stringify({
                definition: "users",
                data: user.toJSON(),
            }),
        };
    }

    /**
     * Get sample users for demo purposes
     * @returns {Array} Sample user data
     */
    getSampleUsers() {
        return [
            {
                id: "user_abc123def456",
                firstName: "Moses",
                lastName: "Chawawa",
                email: "moseskudzai@prepaidplus.co.bw",
                branch: "gaborone",
                account: "78100800",
                createdby: "juSLVOuEaKaWfd6B6QrUTZpXuTt1",
                group: "PrepaidPlus",
                password: "password",
                role: "Administrator",
                userType: "PrepaidPlus",
                currentUserUid: "juSLVOuEaKaWfd6B6QrUTZpXuTt1",
                createdAt: "2024-01-15T10:30:00.000Z",
                updatedAt: "2024-01-15T10:30:00.000Z",
            },
            {
                id: "user_xyz789ghi012",
                firstName: "Jane",
                lastName: "Smith",
                email: "jane.smith@merchant.co.bw",
                branch: "francistown",
                account: "78100801",
                createdby: "juSLVOuEaKaWfd6B6QrUTZpXuTt1",
                group: "Merchant",
                password: "password123",
                role: "Supervisor",
                userType: "Merchant",
                currentUserUid: "user_xyz789ghi012",
                createdAt: "2024-01-16T14:20:00.000Z",
                updatedAt: "2024-01-16T14:20:00.000Z",
            },
            {
                id: "user_mno345pqr678",
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@prepaidplus.co.bw",
                branch: "maun",
                account: "78100802",
                createdby: "juSLVOuEaKaWfd6B6QrUTZpXuTt1",
                group: "PrepaidPlus",
                password: "password456",
                role: "Supervisor",
                userType: "PrepaidPlus",
                currentUserUid: "user_mno345pqr678",
                createdAt: "2024-01-17T09:15:00.000Z",
                updatedAt: "2024-01-17T09:15:00.000Z",
            },
        ];
    }
}
