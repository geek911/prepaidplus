import { describe, it, expect, beforeEach, vi } from "vitest";
import {
    GetAllUsersUseCase,
    GetUserByIdUseCase,
    CreateUserUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
} from "../usecases/user.usecases.js";
import UserModel from "../data/models/user.model.js";

// Mock the UserRepository
vi.mock("../data/repository/user.repository.js", () => {
    return {
        default: class MockUserRepository {
            constructor() {
                this.mockUsers = [
                    new UserModel({
                        id: "user1",
                        firstName: "John",
                        lastName: "Doe",
                        email: "john@test.com",
                        branch: "gaborone",
                        account: "12345",
                        password: "password",
                        role: "Administrator",
                        userType: "PrepaidPlus",
                    }),
                ];
            }

            async getAllUsers() {
                return this.mockUsers;
            }

            async getUserById(id) {
                return this.mockUsers.find((u) => u.id === id) || null;
            }

            async createUser(user) {
                const newUser = new UserModel({ ...user, id: "new-user-id" });
                this.mockUsers.push(newUser);
                return newUser;
            }

            async updateUser(id, userData) {
                const index = this.mockUsers.findIndex((u) => u.id === id);
                if (index === -1) throw new Error("User not found");

                const updatedUser = new UserModel({
                    ...this.mockUsers[index],
                    ...userData,
                    id,
                });
                this.mockUsers[index] = updatedUser;
                return updatedUser;
            }

            async deleteUser(id) {
                const index = this.mockUsers.findIndex((u) => u.id === id);
                if (index === -1) throw new Error("User not found");

                this.mockUsers.splice(index, 1);
                return true;
            }
        },
    };
});

describe("User Use Cases", () => {
    describe("GetAllUsersUseCase", () => {
        let useCase;

        beforeEach(() => {
            useCase = new GetAllUsersUseCase();
        });

        it("should get all users", async () => {
            const users = await useCase.execute();

            expect(Array.isArray(users)).toBe(true);
            expect(users.length).toBeGreaterThan(0);
            expect(users[0]).toBeInstanceOf(UserModel);
        });
    });

    describe("GetUserByIdUseCase", () => {
        let useCase;

        beforeEach(() => {
            useCase = new GetUserByIdUseCase();
        });

        it("should get user by id", async () => {
            const user = await useCase.execute("user1");

            expect(user).toBeInstanceOf(UserModel);
            expect(user.id).toBe("user1");
        });

        it("should return null for non-existent user", async () => {
            const user = await useCase.execute("non-existent");
            expect(user).toBeNull();
        });

        it("should throw error when id is not provided", async () => {
            await expect(useCase.execute()).rejects.toThrow(
                "User ID is required"
            );
            await expect(useCase.execute("")).rejects.toThrow(
                "User ID is required"
            );
        });
    });

    describe("CreateUserUseCase", () => {
        let useCase;

        beforeEach(() => {
            useCase = new CreateUserUseCase();
        });

        it("should create a user", async () => {
            const userData = new UserModel({
                firstName: "Jane",
                lastName: "Smith",
                email: "jane@test.com",
                branch: "francistown",
                account: "67890",
                password: "password123",
                role: "Supervisor",
                userType: "Merchant",
            });

            const createdUser = await useCase.execute(userData);

            expect(createdUser).toBeInstanceOf(UserModel);
            expect(createdUser.firstName).toBe("Jane");
            expect(createdUser.lastName).toBe("Smith");
            expect(createdUser.id).toBe("new-user-id");
        });

        it("should throw error when userData is not provided", async () => {
            await expect(useCase.execute()).rejects.toThrow(
                "User data is required"
            );
            await expect(useCase.execute(null)).rejects.toThrow(
                "User data is required"
            );
        });
    });

    describe("UpdateUserUseCase", () => {
        let useCase;

        beforeEach(() => {
            useCase = new UpdateUserUseCase();
        });

        it("should update a user", async () => {
            const updateData = new UserModel({
                firstName: "Updated",
                lastName: "Name",
            });

            const updatedUser = await useCase.execute("user1", updateData);

            expect(updatedUser).toBeInstanceOf(UserModel);
            expect(updatedUser.firstName).toBe("Updated");
            expect(updatedUser.lastName).toBe("Name");
            expect(updatedUser.id).toBe("user1");
        });

        it("should throw error when id is not provided", async () => {
            const updateData = new UserModel();

            await expect(useCase.execute("", updateData)).rejects.toThrow(
                "User ID is required"
            );
            await expect(useCase.execute(null, updateData)).rejects.toThrow(
                "User ID is required"
            );
        });

        it("should throw error when userData is not provided", async () => {
            await expect(useCase.execute("user1")).rejects.toThrow(
                "User data is required"
            );
            await expect(useCase.execute("user1", null)).rejects.toThrow(
                "User data is required"
            );
        });
    });

    describe("DeleteUserUseCase", () => {
        let useCase;

        beforeEach(() => {
            useCase = new DeleteUserUseCase();
        });

        it("should delete a user", async () => {
            const result = await useCase.execute("user1");
            expect(result).toBe(true);
        });

        it("should throw error when id is not provided", async () => {
            await expect(useCase.execute("")).rejects.toThrow(
                "User ID is required"
            );
            await expect(useCase.execute(null)).rejects.toThrow(
                "User ID is required"
            );
        });

        it("should throw error for non-existent user", async () => {
            await expect(useCase.execute("non-existent")).rejects.toThrow(
                "User not found"
            );
        });
    });
});
