import { describe, it, expect, beforeEach } from "vitest";
import UserRepository from "../data/repository/user.repository.js";
import UserModel from "../data/models/user.model.js";

describe("UserRepository", () => {
    let userRepository;
    let userData;

    beforeEach(() => {
        userRepository = new UserRepository();
        userData = {
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@test.com",
            branch: "gaborone",
            account: "78100803",
            createdby: "test-user",
            group: "PrepaidPlus",
            password: "password123",
            role: "Supervisor",
            userType: "PrepaidPlus",
            currentUserUid: "test-user-uid",
        };
    });

    describe("getAllUsers", () => {
        it("should return an array of users", async () => {
            const users = await userRepository.getAllUsers();

            expect(Array.isArray(users)).toBe(true);
            expect(users.length).toBeGreaterThan(0);
            expect(users[0]).toBeInstanceOf(UserModel);
        });
    });

    describe("getUserById", () => {
        it("should return a user by ID", async () => {
            const users = await userRepository.getAllUsers();
            const userId = users[0].id;

            const user = await userRepository.getUserById(userId);

            expect(user).toBeInstanceOf(UserModel);
            expect(user.id).toBe(userId);
        });

        it("should return null for non-existent user", async () => {
            const user = await userRepository.getUserById("non-existent-id");
            expect(user).toBeNull();
        });
    });

    describe("createUser", () => {
        it("should create a new user", async () => {
            const user = new UserModel(userData);
            const createdUser = await userRepository.createUser(user);

            expect(createdUser).toBeInstanceOf(UserModel);
            expect(createdUser.firstName).toBe(userData.firstName);
            expect(createdUser.lastName).toBe(userData.lastName);
            expect(createdUser.email).toBe(userData.email);
            expect(createdUser.id).toBeDefined();
        });

        it("should throw error for invalid user data", async () => {
            const invalidUserData = { ...userData, email: "" };
            const user = new UserModel(invalidUserData);

            await expect(userRepository.createUser(user)).rejects.toThrow();
        });

        it("should throw error for duplicate email", async () => {
            const existingUsers = await userRepository.getAllUsers();
            userData.email = existingUsers[0].email;

            const user = new UserModel(userData);

            await expect(userRepository.createUser(user)).rejects.toThrow(
                "User with this email already exists"
            );
        });
    });

    describe("updateUser", () => {
        it("should update an existing user", async () => {
            const users = await userRepository.getAllUsers();
            const userId = users[0].id;

            const updatedData = new UserModel({
                firstName: "Updated",
                lastName: "Name",
                email: "updated@test.com",
                branch: "francistown",
                account: "78100804",
                password: "newpassword",
                role: "Administrator",
                userType: "Merchant",
            });

            const updatedUser = await userRepository.updateUser(
                userId,
                updatedData
            );

            expect(updatedUser.firstName).toBe("Updated");
            expect(updatedUser.lastName).toBe("Name");
            expect(updatedUser.email).toBe("updated@test.com");
            expect(updatedUser.id).toBe(userId);
        });

        it("should throw error for non-existent user", async () => {
            const testUserData = new UserModel(userData);

            await expect(
                userRepository.updateUser("non-existent-id", testUserData)
            ).rejects.toThrow("User not found");
        });

        it("should throw error for duplicate email in update", async () => {
            const users = await userRepository.getAllUsers();
            if (users.length < 2) return; // Skip if not enough users

            const userId = users[0].id;
            const duplicateEmail = users[1].email;

            const updatedData = new UserModel({
                ...users[0],
                email: duplicateEmail,
            });

            await expect(
                userRepository.updateUser(userId, updatedData)
            ).rejects.toThrow("User with this email already exists");
        });
    });

    describe("deleteUser", () => {
        it("should delete an existing user", async () => {
            // First create a user to delete
            const user = new UserModel(userData);
            const createdUser = await userRepository.createUser(user);

            const result = await userRepository.deleteUser(createdUser.id);
            expect(result).toBe(true);

            // Verify user is deleted
            const deletedUser = await userRepository.getUserById(
                createdUser.id
            );
            expect(deletedUser).toBeNull();
        });

        it("should throw error for non-existent user", async () => {
            await expect(
                userRepository.deleteUser("non-existent-id")
            ).rejects.toThrow("User not found");
        });
    });

    describe("dataToPayload", () => {
        it("should format user data to API payload", () => {
            const user = new UserModel(userData);
            const payload = userRepository.dataToPayload(user);

            expect(payload).toHaveProperty("data");
            expect(typeof payload.data).toBe("string");

            const parsedData = JSON.parse(payload.data);
            expect(parsedData).toHaveProperty("definition", "users");
            expect(parsedData).toHaveProperty("data");
            expect(parsedData.data).toHaveProperty(
                "firstName",
                userData.firstName
            );
        });
    });

    describe("getSampleUsers", () => {
        it("should return sample user data", () => {
            const sampleUsers = userRepository.getSampleUsers();

            expect(Array.isArray(sampleUsers)).toBe(true);
            expect(sampleUsers.length).toBeGreaterThan(0);
            expect(sampleUsers[0]).toHaveProperty("firstName");
            expect(sampleUsers[0]).toHaveProperty("lastName");
            expect(sampleUsers[0]).toHaveProperty("email");
        });
    });
});
