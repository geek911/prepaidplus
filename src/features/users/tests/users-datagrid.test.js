import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import UserController from "../presentation/controllers/users.controller.js";
import UserModel from "../data/models/user.model.js";
import { readFileSync } from "fs";
import { join } from "path";

// Helper function to load template
function loadTemplate(templateName) {
    const templatePath = join(
        process.cwd(),
        "src/features/users/tests/templates",
        `${templateName}.f7`
    );
    const templateContent = readFileSync(templatePath, "utf-8");

    // Extract template and style content
    const templateMatch = templateContent.match(
        /<template>([\s\S]*?)<\/template>/
    );
    const styleMatch = templateContent.match(/<style>([\s\S]*?)<\/style>/);

    return {
        html: templateMatch ? templateMatch[1].trim() : "",
        css: styleMatch ? styleMatch[1].trim() : "",
    };
}

// Helper function to inject CSS
function injectCSS(css) {
    const styleElement = document.createElement("style");
    styleElement.textContent = css;
    document.head.appendChild(styleElement);
    return styleElement;
}

// Mock dependencies
vi.mock("../usecases/user.usecases.js", () => ({
    GetAllUsersUseCase: vi.fn().mockImplementation(() => ({
        execute: vi.fn().mockResolvedValue([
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
                group: "Admin Group",
                createdAt: "2024-01-15T10:30:00.000Z",
            }),
            new UserModel({
                id: "user2",
                firstName: "Jane",
                lastName: "Smith",
                email: "jane@test.com",
                branch: "francistown",
                account: "67890",
                password: "password",
                role: "User",
                userType: "Business",
                group: "User Group",
                createdAt: "2024-01-20T14:15:00.000Z",
            }),
            new UserModel({
                id: "user3",
                firstName: "Mike",
                lastName: "Johnson",
                email: "mike@test.com",
                branch: "maun",
                account: "11111",
                password: "password",
                role: "Manager",
                userType: "Corporate",
                group: "Manager Group",
                createdAt: "2024-01-25T09:45:00.000Z",
            }),
        ]),
    })),
    GetUserByIdUseCase: vi.fn(),
    CreateUserUseCase: vi.fn(),
    UpdateUserUseCase: vi.fn(),
    DeleteUserUseCase: vi.fn(),
}));

vi.mock("../data/repository/user.repository.js", () => ({
    default: class MockUserRepository {},
}));

describe("Users DataGrid Population", () => {
    let userController;
    let mockApp;
    let container;
    let styleElement;

    beforeEach(() => {
        // Load template and styles
        const template = loadTemplate("users-page");

        // Inject CSS
        styleElement = injectCSS(template.css);

        // Setup DOM with template
        document.body.innerHTML = template.html;

        // Add CSS classes for state management
        const viewElement = document.getElementById("view-users");
        if (viewElement) {
            viewElement.classList.add("test-users-page");
        }

        // Mock Framework7 app
        mockApp = {
            dataTable: {
                create: vi.fn(() => ({
                    destroy: vi.fn(),
                })),
            },
            dialog: {
                create: vi.fn(() => ({
                    open: vi.fn(),
                    close: vi.fn(),
                    destroy: vi.fn(),
                })),
            },
            popup: {
                create: vi.fn(() => ({
                    open: vi.fn(),
                    close: vi.fn(),
                    destroy: vi.fn(),
                })),
            },
            toast: {
                create: vi.fn(() => ({
                    open: vi.fn(),
                })),
            },
        };

        container = document.getElementById("view-users");
        userController = new UserController(mockApp, container);
    });

    afterEach(() => {
        document.body.innerHTML = "";
        // Remove injected styles
        if (styleElement && styleElement.parentNode) {
            styleElement.parentNode.removeChild(styleElement);
        }
        vi.clearAllMocks();
    });

    // Helper functions for CSS state management
    const toggleEmptyState = (show) => {
        const viewElement = document.getElementById("view-users");
        if (viewElement) {
            viewElement.classList.toggle("show-empty-state", show);
            viewElement.classList.toggle("hide-empty-state", !show);
        }
    };

    describe("Data Grid Population", () => {
        it("should populate data grid with user data when initialized", async () => {
            // Initialize controller
            await userController.init(mockApp);

            // Wait a bit for async operations
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Get table body
            const tbody = document.querySelector(".users-data-table tbody");
            expect(tbody).not.toBeNull();

            // Check that rows were created
            const rows = tbody.querySelectorAll("tr");
            expect(rows.length).toBe(3);

            // Verify first user row data
            const firstRowCells = rows[0].querySelectorAll("td");
            expect(firstRowCells[0].textContent).toBe("John Doe");
            expect(firstRowCells[1].textContent).toBe("john@test.com");
            expect(firstRowCells[2].textContent).toBe("gaborone");
            expect(firstRowCells[4].textContent).toBe("Administrator");

            // Verify action buttons exist with correct data attributes
            const editBtn = rows[0].querySelector(".edit-user-btn");
            const deleteBtn = rows[0].querySelector(".delete-user-btn");
            expect(editBtn).not.toBeNull();
            expect(deleteBtn).not.toBeNull();
            expect(editBtn.dataset.id).toBe("user1");
            expect(deleteBtn.dataset.id).toBe("user1");
        });

        it("should apply responsive CSS classes correctly", async () => {
            await userController.init(mockApp);
            await new Promise((resolve) => setTimeout(resolve, 100));

            const tbody = document.querySelector(".users-data-table tbody");
            const firstRow = tbody.querySelector("tr");
            const cells = firstRow.querySelectorAll("td");

            // Check tablet-only classes (Branch and Account columns)
            expect(cells[2].classList.contains("tablet-only")).toBe(true);
            expect(cells[3].classList.contains("tablet-only")).toBe(true);

            // Check desktop-only classes (Type, Group, Created columns)
            expect(cells[5].classList.contains("desktop-only")).toBe(true);
            expect(cells[6].classList.contains("desktop-only")).toBe(true);
            expect(cells[7].classList.contains("desktop-only")).toBe(true);

            // Check actions column class
            expect(cells[8].classList.contains("actions-column")).toBe(true);
        });

        it("should format dates correctly", async () => {
            await userController.init(mockApp);
            await new Promise((resolve) => setTimeout(resolve, 100));

            const tbody = document.querySelector(".users-data-table tbody");
            const firstRow = tbody.querySelector("tr");
            const createdDateCell = firstRow.querySelectorAll("td")[7];

            // Should be formatted date, not ISO string
            expect(createdDateCell.textContent).not.toBe(
                "2024-01-15T10:30:00.000Z"
            );
            expect(createdDateCell.textContent).toMatch(
                /\d{1,2}\/\d{1,2}\/\d{4}/
            );
        });

        it("should display all user data correctly", async () => {
            await userController.init(mockApp);
            await new Promise((resolve) => setTimeout(resolve, 100));

            const tbody = document.querySelector(".users-data-table tbody");
            const rows = tbody.querySelectorAll("tr");

            // Check all three users are displayed with correct names
            expect(rows[0].querySelector("td").textContent).toBe("John Doe");
            expect(rows[1].querySelector("td").textContent).toBe("Jane Smith");
            expect(rows[2].querySelector("td").textContent).toBe(
                "Mike Johnson"
            );

            // Check different user roles
            expect(rows[0].querySelectorAll("td")[4].textContent).toBe(
                "Administrator"
            );
            expect(rows[1].querySelectorAll("td")[4].textContent).toBe("User");
            expect(rows[2].querySelectorAll("td")[4].textContent).toBe(
                "Manager"
            );
        });

        it("should clear table and repopulate correctly", async () => {
            await userController.init(mockApp);
            await new Promise((resolve) => setTimeout(resolve, 100));

            const tbody = document.querySelector(".users-data-table tbody");

            // Verify initial population
            expect(tbody.querySelectorAll("tr")).toHaveLength(3);

            // Clear table manually
            tbody.innerHTML = "";
            expect(tbody.querySelectorAll("tr")).toHaveLength(0);

            // Repopulate using the controller method
            userController.populateTable();

            // Should have data again
            expect(tbody.querySelectorAll("tr")).toHaveLength(3);
            expect(tbody.querySelector("td").textContent).toBe("John Doe");
        });
    });

    describe("Empty State Handling", () => {
        it("should show empty state when no users are available", async () => {
            // Override the use case to return empty array
            userController.getAllUsersUseCase.execute = vi
                .fn()
                .mockResolvedValue([]);

            await userController.init(mockApp);
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Since the controller uses direct style manipulation,
            // we test that the empty state element exists and has correct display style
            const emptyState = document.getElementById("users-empty-state");
            expect(emptyState).not.toBeNull();

            // The controller should set this to 'block'
            expect(emptyState.style.display).toBe("block");
        });

        it("should hide empty state when users are present", async () => {
            await userController.init(mockApp);
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Check empty state is hidden by controller
            const emptyState = document.getElementById("users-empty-state");
            expect(emptyState.style.display).toBe("none");
        });

        it("should support CSS-based state toggling via helper function", () => {
            // Test our CSS helper function independently
            toggleEmptyState(true);
            const viewElement = document.getElementById("view-users");
            expect(viewElement.classList.contains("show-empty-state")).toBe(
                true
            );
            expect(viewElement.classList.contains("hide-empty-state")).toBe(
                false
            );

            toggleEmptyState(false);
            expect(viewElement.classList.contains("show-empty-state")).toBe(
                false
            );
            expect(viewElement.classList.contains("hide-empty-state")).toBe(
                true
            );
        });
    });

    describe("Framework7 Integration", () => {
        it("should attempt to create Framework7 DataTable when users are present", async () => {
            await userController.init(mockApp);
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Should have called DataTable.create
            expect(mockApp.dataTable.create).toHaveBeenCalledWith({
                el: ".users-data-table",
                searchbar: true,
                searchbarPlaceholder: "Search users...",
            });
        });

        it("should handle DataTable creation errors gracefully", async () => {
            // Mock DataTable creation to throw error
            mockApp.dataTable.create.mockImplementation(() => {
                throw new Error("DataTable creation failed");
            });

            // Should not throw during initialization
            await expect(userController.init(mockApp)).resolves.not.toThrow();

            // Table should still be populated despite DataTable error
            await new Promise((resolve) => setTimeout(resolve, 100));
            const tbody = document.querySelector(".users-data-table tbody");
            expect(tbody.querySelectorAll("tr")).toHaveLength(3);
        });
    });

    describe("Error Handling", () => {
        it("should handle missing table body gracefully", () => {
            // Remove table body from DOM
            const tbody = document.querySelector(".users-data-table tbody");
            tbody.remove();

            // Should not throw when trying to populate
            const consoleSpy = vi
                .spyOn(console, "error")
                .mockImplementation(() => {});

            expect(() => userController.populateTable()).not.toThrow();
            expect(consoleSpy).toHaveBeenCalledWith("Table body not found");

            consoleSpy.mockRestore();
        });

        it("should handle user loading errors", async () => {
            // Mock the use case to throw error
            userController.getAllUsersUseCase.execute = vi
                .fn()
                .mockRejectedValue(new Error("Load failed"));

            // Should initialize without throwing
            await expect(userController.init(mockApp)).resolves.not.toThrow();

            // Should show empty state on error (controller uses direct style manipulation)
            await new Promise((resolve) => setTimeout(resolve, 100));
            const emptyState = document.getElementById("users-empty-state");
            expect(emptyState.style.display).toBe("block");
        });
    });
});
