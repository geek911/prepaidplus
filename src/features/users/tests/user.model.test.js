import { describe, it, expect, beforeEach } from "vitest";
import UserModel from "../data/models/user.model.js";

describe("UserModel", () => {
    let userData;

    beforeEach(() => {
        userData = {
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
        };
    });

    describe("Constructor", () => {
        it("should create a user with provided data", () => {
            const user = new UserModel(userData);

            expect(user.firstName).toBe("Moses");
            expect(user.lastName).toBe("Chawawa");
            expect(user.email).toBe("moseskudzai@prepaidplus.co.bw");
            expect(user.branch).toBe("gaborone");
            expect(user.account).toBe("78100800");
            expect(user.role).toBe("Administrator");
            expect(user.userType).toBe("PrepaidPlus");
        });

        it("should create a user with default values when no data provided", () => {
            const user = new UserModel();

            expect(user.firstName).toBe("");
            expect(user.lastName).toBe("");
            expect(user.email).toBe("");
            expect(user.group).toBe("PrepaidPlus");
            expect(user.role).toBe("Supervisor");
            expect(user.userType).toBe("PrepaidPlus");
        });

        it("should generate an ID if not provided", () => {
            const user = new UserModel(userData);
            expect(user.id).toBeDefined();
            expect(user.id.length).toBeGreaterThan(0);
        });
    });

    describe("Validation", () => {
        it("should validate a correct user", () => {
            const user = new UserModel(userData);
            const validation = user.validate();

            expect(validation.isValid).toBe(true);
            expect(validation.errors).toHaveLength(0);
        });

        it("should require firstName", () => {
            userData.firstName = "";
            const user = new UserModel(userData);
            const validation = user.validate();

            expect(validation.isValid).toBe(false);
            expect(validation.errors).toContain("First name is required");
        });

        it("should require lastName", () => {
            userData.lastName = "";
            const user = new UserModel(userData);
            const validation = user.validate();

            expect(validation.isValid).toBe(false);
            expect(validation.errors).toContain("Last name is required");
        });

        it("should require email", () => {
            userData.email = "";
            const user = new UserModel(userData);
            const validation = user.validate();

            expect(validation.isValid).toBe(false);
            expect(validation.errors).toContain("Email is required");
        });

        it("should validate email format", () => {
            userData.email = "invalid-email";
            const user = new UserModel(userData);
            const validation = user.validate();

            expect(validation.isValid).toBe(false);
            expect(validation.errors).toContain(
                "Please enter a valid email address"
            );
        });

        it("should require branch", () => {
            userData.branch = "";
            const user = new UserModel(userData);
            const validation = user.validate();

            expect(validation.isValid).toBe(false);
            expect(validation.errors).toContain("Branch is required");
        });

        it("should require account", () => {
            userData.account = "";
            const user = new UserModel(userData);
            const validation = user.validate();

            expect(validation.isValid).toBe(false);
            expect(validation.errors).toContain("Account is required");
        });

        it("should require password", () => {
            userData.password = "";
            const user = new UserModel(userData);
            const validation = user.validate();

            expect(validation.isValid).toBe(false);
            expect(validation.errors).toContain("Password is required");
        });

        it("should require password to be at least 6 characters", () => {
            userData.password = "12345";
            const user = new UserModel(userData);
            const validation = user.validate();

            expect(validation.isValid).toBe(false);
            expect(validation.errors).toContain(
                "Password must be at least 6 characters long"
            );
        });

        it("should validate role values", () => {
            userData.role = "InvalidRole";
            const user = new UserModel(userData);
            const validation = user.validate();

            expect(validation.isValid).toBe(false);
            expect(validation.errors).toContain(
                "Role must be Administrator or Supervisor"
            );
        });

        it("should validate userType values", () => {
            userData.userType = "InvalidType";
            const user = new UserModel(userData);
            const validation = user.validate();

            expect(validation.isValid).toBe(false);
            expect(validation.errors).toContain(
                "User type must be Merchant or PrepaidPlus"
            );
        });
    });

    describe("Methods", () => {
        it("should return full name", () => {
            const user = new UserModel(userData);
            expect(user.getFullName()).toBe("Moses Chawawa");
        });

        it("should handle empty names in getFullName", () => {
            const user = new UserModel({ firstName: "", lastName: "" });
            expect(user.getFullName()).toBe("");
        });

        it("should convert to JSON", () => {
            const user = new UserModel(userData);
            const json = user.toJSON();

            expect(json.firstName).toBe("Moses");
            expect(json.lastName).toBe("Chawawa");
            expect(json.email).toBe("moseskudzai@prepaidplus.co.bw");
            expect(json.id).toBeDefined();
            expect(json.createdAt).toBeDefined();
            expect(json.updatedAt).toBeDefined();
        });

        it("should validate email format correctly", () => {
            const user = new UserModel();

            expect(user.isValidEmail("test@example.com")).toBe(true);
            expect(user.isValidEmail("test.email+tag@example.co.uk")).toBe(
                true
            );
            expect(user.isValidEmail("invalid")).toBe(false);
            expect(user.isValidEmail("invalid@")).toBe(false);
            expect(user.isValidEmail("@invalid.com")).toBe(false);
            expect(user.isValidEmail("invalid@.com")).toBe(false);
        });
    });
});
