import UserModel from "../../data/models/user.model.js";
import {
    GetAllUsersUseCase,
    GetUserByIdUseCase,
    CreateUserUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
} from "../../usecases/user.usecases.js";
import {
    loadTemplate,
    injectCSS,
    renderTemplate,
} from "../../../shared/utils/template-loader.js";

/**
 * User Controller for managing user CRUD operations
 */
export default class UserController {
    constructor(app, container = null) {
        this.app = app; // Store app reference for navigation
        this.container = container; // Store container reference for dependency injection (used in tests)
        this.users = []; // Initialize empty users array
        this.getAllUsersUseCase = new GetAllUsersUseCase();
        this.getUserByIdUseCase = new GetUserByIdUseCase();
        this.createUserUseCase = new CreateUserUseCase();
        this.updateUserUseCase = new UpdateUserUseCase();
        this.deleteUserUseCase = new DeleteUserUseCase();

        // Load templates
        this.userRowTemplate = null;
        this.initializeTemplates();

        // Bind methods to preserve context
        this.loadUsers = this.loadUsers.bind(this);
        this.showCreateUserModal = this.showCreateUserModal.bind(this);
        this.showEditUserModal = this.showEditUserModal.bind(this);
        this.handleCreateUser = this.handleCreateUser.bind(this);
        this.handleUpdateUser = this.handleUpdateUser.bind(this);
        this.handleDeleteUser = this.handleDeleteUser.bind(this);
        this.refreshDataTable = this.refreshDataTable.bind(this);

        // Add page event listener for form handling
        this.initializePageEvents();
    }

    /**
     * Initialize page event listeners
     */
    initializePageEvents() {
        document.addEventListener("page:init", (e) => {
            const page = e.detail;
            if (page.name === "user-form") {
                this.initializeUserForm();
            }
        });
    }

    /**
     * Initialize user form page
     */
    initializeUserForm() {
        console.log("User form page initialized");
        this.bindFormEvents();
        this.initializeFormValidation();
    }

    /**
     * Initialize templates
     */
    initializeTemplates() {
        try {
            this.userRowTemplate = loadTemplate(
                "./features/users/presentation/templates/user-table-row.f7"
            );
            if (this.userRowTemplate.css) {
                injectCSS(this.userRowTemplate.css, "user-table-row-styles");
            }
        } catch (error) {
            console.error("Error loading user templates:", error);
        }
    }

    /**
     * Initialize the users page
     * @param {Object} app - Framework7 app instance
     */
    async init(app) {
        this.app = app;
        this.toast = app.toast;
        this.dialog = app.dialog;

        try {
            // Show loading indicator
            this.showLoadingIndicator(true);

            await this.loadUsers();
            this.initDataTable();
            this.bindEvents();

            // Hide loading indicator
            this.showLoadingIndicator(false);
        } catch (error) {
            console.error("Error initializing users page:", error);
            this.showLoadingIndicator(false);
            this.showError("Failed to load users page");
        }
    }

    /**
     * Cleanup when page is removed
     */
    cleanup() {
        if (this.dataTable) {
            this.dataTable.destroy();
        }
    }

    /**
     * Show/hide loading indicator
     * @param {boolean} show - Whether to show or hide the loading indicator
     */
    showLoadingIndicator(show) {
        const loadingElement = document.getElementById("users-loading");
        if (loadingElement) {
            loadingElement.style.display = show ? "block" : "none";
        }
    }

    /**
     * Show/hide empty state
     * @param {boolean} show - Whether to show or hide the empty state
     */
    showEmptyState(show) {
        const emptyStateElement = document.getElementById("users-empty-state");
        const tableContainer = document.querySelector(".users-table-container");

        if (emptyStateElement) {
            emptyStateElement.style.display = show ? "block" : "none";
        }

        if (tableContainer) {
            tableContainer.style.display = show ? "none" : "block";
        }
    }

    /**
     * Handle logout action
     */
    handleLogout() {
        if (!this.app || !this.app.dialog) return;

        this.app.dialog.confirm(
            "Are you sure you want to logout?",
            "Logout",
            () => {
                // Clear any stored authentication data
                localStorage.removeItem("authToken");
                sessionStorage.clear();

                // Redirect to login
                if (this.app.views && this.app.views.main) {
                    this.app.views.main.router.navigate("/login", {
                        clearPreviousHistory: true,
                    });
                }
            }
        );
    }

    /**
     * Load users from the repository
     */
    async loadUsers() {
        try {
            this.users = await this.getAllUsersUseCase.execute();
            if (!this.users) {
                this.users = [];
            }
        } catch (error) {
            console.error("Error loading users:", error);
            this.users = [];
            this.showError("Failed to load users");
        }
    }

    /**
     * Initialize Framework7 DataTable
     */
    async initDataTable() {
        // Check if we have users to display
        if (!this.users || this.users.length === 0) {
            this.showEmptyState(true);
            return;
        }

        // Hide empty state and show data table
        this.showEmptyState(false);

        // Wait for DOM to be ready
        await new Promise((resolve) => setTimeout(resolve, 50));

        // Populate table body manually
        this.populateTable();

        // Create DataTable without complex configuration
        try {
            this.dataTable = this.app.dataTable.create({
                el: ".users-data-table",
                searchbar: true,
                searchbarPlaceholder: "Search users...",
            });
        } catch (error) {
            console.error(
                "DataTable creation failed, continuing with basic table:",
                error
            );
        }
    }

    /**
     * Populate the table with user data
     */
    populateTable() {
        const tbody = document.querySelector(".users-data-table tbody");
        if (!tbody) {
            console.error("Table body not found");
            return;
        }

        tbody.innerHTML = "";

        this.users.forEach((user) => {
            if (this.userRowTemplate && this.userRowTemplate.html) {
                // Use template with data
                const rowData = {
                    id: user.id,
                    fullName: user.getFullName(),
                    email: user.email,
                    branch: user.branch,
                    account: user.account,
                    role: user.role,
                    userType: user.userType,
                    group: user.group,
                    createdAt: new Date(user.createdAt).toLocaleDateString(),
                };

                const renderedRow = renderTemplate(
                    this.userRowTemplate.html,
                    rowData
                );
                const tempDiv = document.createElement("div");
                tempDiv.innerHTML = renderedRow;
                const row = tempDiv.firstElementChild;
                tbody.appendChild(row);
            } else {
                // Fallback to inline HTML if template fails to load
                const row = document.createElement("tr");
                row.innerHTML = `
                    <td>${user.getFullName()}</td>
                    <td>${user.email}</td>
                    <td class="tablet-only">${user.branch}</td>
                    <td class="tablet-only">${user.account}</td>
                    <td>${user.role}</td>
                    <td class="desktop-only">${user.userType}</td>
                    <td class="desktop-only">${user.group}</td>
                    <td class="desktop-only">${new Date(user.createdAt).toLocaleDateString()}</td>
                    <td class="actions-column">
                        <div class="data-table-actions">
                            <button class="button button-small button-fill edit-user-btn" data-id="${user.id}">
                                <i class="icon f7-icons">pencil</i> Edit
                            </button>
                            <button class="button button-small button-fill color-red delete-user-btn" data-id="${user.id}">
                                <i class="icon f7-icons">trash</i> Delete
                            </button>
                        </div>
                    </td>
                `;
                tbody.appendChild(row);
            }
        });
    } /**
     * Bind event listeners
     */
    bindEvents() {
        // Create user button - navigate to form instead of modal
        document.addEventListener("click", (e) => {
            if (e.target.closest("#create-user-btn")) {
                console.log(
                    "Create user button clicked, navigating to form..."
                );
                e.preventDefault();
                this.navigateToCreateForm();
            }

            if (e.target.closest(".edit-user-btn")) {
                const userId = e.target.closest(".edit-user-btn").dataset.id;
                this.showEditUserModal(userId);
            }

            if (e.target.closest(".delete-user-btn")) {
                const userId = e.target.closest(".delete-user-btn").dataset.id;
                this.confirmDeleteUser(userId);
            }

            // Handle logout button
            if (e.target.closest("#users-action-logout")) {
                this.handleLogout();
            }

            // Handle empty state create button
            if (e.target.closest("#empty-state-create-btn")) {
                this.showCreateUserModal();
            }
        });

        // Form submissions
        document.addEventListener("submit", (e) => {
            if (e.target.id === "create-user-form") {
                e.preventDefault();
                this.handleCreateUser(e.target);
            }

            if (e.target.id === "edit-user-form") {
                e.preventDefault();
                this.handleUpdateUser(e.target);
            }
        });
    }

    /**
     * Navigate to create user form
     */
    navigateToCreateForm() {
        console.log("Navigating to create form...");
        try {
            this.app.views.main.router.navigate("/users/create", {
                animate: true,
                pushState: true,
            });
            console.log("Navigation successful");
        } catch (error) {
            console.error("Navigation error:", error);
        }
    }

    /**
     * Show create user modal
     */
    showCreateUserModal() {
        const modalHtml = `
            <div class="popup" id="create-user-popup">
                <div class="view">
                    <div class="page">
                        <div class="navbar">
                            <div class="navbar-bg"></div>
                            <div class="navbar-inner">
                                <div class="left">
                                    <a class="link popup-close">
                                        <i class="icon f7-icons">xmark</i>
                                    </a>
                                </div>
                                <div class="title">Create New User</div>
                                <div class="right">
                                    <a class="link popup-close">Done</a>
                                </div>
                            </div>
                        </div>
                        <div class="page-content">
                            <div class="user-form-container">
                                <div class="user-form-header">
                                    <h2>Add New User</h2>
                                    <p>Fill in the user information below</p>
                                </div>
                                
                                <form id="create-user-form" class="list list-strong-ios list-dividers-ios list-outline-ios">
                                    <ul>
                                        <li>
                                            <div class="item-content item-input">
                                                <div class="item-inner">
                                                    <div class="item-title item-label">First Name</div>
                                                    <div class="item-input-wrap">
                                                        <input type="text" name="firstName" required placeholder="Enter first name" />
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                        <li>
                                            <div class="item-content item-input">
                                                <div class="item-inner">
                                                    <div class="item-title item-label">Last Name</div>
                                                    <div class="item-input-wrap">
                                                        <input type="text" name="lastName" required placeholder="Enter last name" />
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                        <li>
                                            <div class="item-content item-input">
                                                <div class="item-inner">
                                                    <div class="item-title item-label">Email Address</div>
                                                    <div class="item-input-wrap">
                                                        <input type="email" name="email" required placeholder="Enter email address" />
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                        <li>
                                            <div class="item-content item-input">
                                                <div class="item-inner">
                                                    <div class="item-title item-label">Branch</div>
                                                    <div class="item-input-wrap">
                                                        <select name="branch" required>
                                                            <option value="">Select branch</option>
                                                            <option value="gaborone">Gaborone</option>
                                                            <option value="francistown">Francistown</option>
                                                            <option value="maun">Maun</option>
                                                            <option value="kasane">Kasane</option>
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                        <li>
                                            <div class="item-content item-input">
                                                <div class="item-inner">
                                                    <div class="item-title item-label">Account Number</div>
                                                    <div class="item-input-wrap">
                                                        <input type="text" name="account" required placeholder="Enter account number" />
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                        <li>
                                            <div class="item-content item-input">
                                                <div class="item-inner">
                                                    <div class="item-title item-label">Role</div>
                                                    <div class="item-input-wrap">
                                                        <select name="role" required>
                                                            <option value="">Select role</option>
                                                            <option value="Administrator">Administrator</option>
                                                            <option value="Supervisor">Supervisor</option>
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                        <li>
                                            <div class="item-content item-input">
                                                <div class="item-inner">
                                                    <div class="item-title item-label">User Type</div>
                                                    <div class="item-input-wrap">
                                                        <select name="userType" required>
                                                            <option value="">Select user type</option>
                                                            <option value="PrepaidPlus">PrepaidPlus</option>
                                                            <option value="Merchant">Merchant</option>
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                        <li>
                                            <div class="item-content item-input">
                                                <div class="item-inner">
                                                    <div class="item-title item-label">Group</div>
                                                    <div class="item-input-wrap">
                                                        <input type="text" name="group" placeholder="Enter group" value="PrepaidPlus" />
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                        <li>
                                            <div class="item-content item-input">
                                                <div class="item-inner">
                                                    <div class="item-title item-label">Password</div>
                                                    <div class="item-input-wrap">
                                                        <input type="password" name="password" required placeholder="Enter password" />
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                    </ul>
                                </form>

                                <div class="block block-strong grid grid-cols-2 grid-gap form-actions">
                                    <button type="button" class="button button-large button-outline popup-close">Cancel</button>
                                    <button type="submit" form="create-user-form" class="button button-large button-fill">
                                        <i class="icon f7-icons">plus</i>
                                        <span>Create User</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const modal = this.app.popup.create({
            content: modalHtml,
            on: {
                closed: function () {
                    this.destroy();
                },
            },
        });

        modal.open();
    }

    /**
     * Show edit user modal
     */
    async showEditUserModal(userId) {
        try {
            const user = await this.getUserByIdUseCase.execute(userId);
            if (!user) {
                this.showError("User not found");
                return;
            }

            const modalHtml = `
                <div class="popup" id="edit-user-popup">
                    <div class="view">
                        <div class="page">
                            <div class="navbar">
                                <div class="navbar-bg"></div>
                                <div class="navbar-inner">
                                    <div class="left">
                                        <a class="link popup-close">
                                            <i class="icon f7-icons">xmark</i>
                                        </a>
                                    </div>
                                    <div class="title">Edit User</div>
                                    <div class="right">
                                        <a class="link popup-close">Done</a>
                                    </div>
                                </div>
                            </div>
                            <div class="page-content">
                                <div class="user-form-container">
                                    <div class="user-form-header">
                                        <h2>Edit User</h2>
                                        <p>Update user information</p>
                                    </div>
                                    
                                    <form id="edit-user-form" class="list list-strong-ios list-dividers-ios list-outline-ios" data-user-id="${user.id}">
                                        <ul>
                                            <li>
                                                <div class="item-content item-input">
                                                    <div class="item-inner">
                                                        <div class="item-title item-label">First Name</div>
                                                        <div class="item-input-wrap">
                                                            <input type="text" name="firstName" required placeholder="Enter first name" value="${user.firstName}" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div class="item-content item-input">
                                                    <div class="item-inner">
                                                        <div class="item-title item-label">Last Name</div>
                                                        <div class="item-input-wrap">
                                                            <input type="text" name="lastName" required placeholder="Enter last name" value="${user.lastName}" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div class="item-content item-input">
                                                    <div class="item-inner">
                                                        <div class="item-title item-label">Email Address</div>
                                                        <div class="item-input-wrap">
                                                            <input type="email" name="email" required placeholder="Enter email address" value="${user.email}" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div class="item-content item-input">
                                                    <div class="item-inner">
                                                        <div class="item-title item-label">Branch</div>
                                                        <div class="item-input-wrap">
                                                            <select name="branch" required>
                                                                <option value="">Select branch</option>
                                                                <option value="gaborone" ${user.branch === "gaborone" ? "selected" : ""}>Gaborone</option>
                                                                <option value="francistown" ${user.branch === "francistown" ? "selected" : ""}>Francistown</option>
                                                                <option value="maun" ${user.branch === "maun" ? "selected" : ""}>Maun</option>
                                                                <option value="kasane" ${user.branch === "kasane" ? "selected" : ""}>Kasane</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div class="item-content item-input">
                                                    <div class="item-inner">
                                                        <div class="item-title item-label">Account Number</div>
                                                        <div class="item-input-wrap">
                                                            <input type="text" name="account" required placeholder="Enter account number" value="${user.account}" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div class="item-content item-input">
                                                    <div class="item-inner">
                                                        <div class="item-title item-label">Role</div>
                                                        <div class="item-input-wrap">
                                                            <select name="role" required>
                                                                <option value="">Select role</option>
                                                                <option value="Administrator" ${user.role === "Administrator" ? "selected" : ""}>Administrator</option>
                                                                <option value="Supervisor" ${user.role === "Supervisor" ? "selected" : ""}>Supervisor</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div class="item-content item-input">
                                                    <div class="item-inner">
                                                        <div class="item-title item-label">User Type</div>
                                                        <div class="item-input-wrap">
                                                            <select name="userType" required>
                                                                <option value="">Select user type</option>
                                                                <option value="PrepaidPlus" ${user.userType === "PrepaidPlus" ? "selected" : ""}>PrepaidPlus</option>
                                                                <option value="Merchant" ${user.userType === "Merchant" ? "selected" : ""}>Merchant</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div class="item-content item-input">
                                                    <div class="item-inner">
                                                        <div class="item-title item-label">Group</div>
                                                        <div class="item-input-wrap">
                                                            <input type="text" name="group" placeholder="Enter group" value="${user.group}" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                            <li>
                                                <div class="item-content item-input">
                                                    <div class="item-inner">
                                                        <div class="item-title item-label">Password</div>
                                                        <div class="item-input-wrap">
                                                            <input type="password" name="password" placeholder="Leave empty to keep current password" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                        </ul>
                                    </form>

                                    <div class="block block-strong grid grid-cols-2 grid-gap form-actions">
                                        <button type="button" class="button button-large button-outline popup-close">Cancel</button>
                                        <button type="submit" form="edit-user-form" class="button button-large button-fill">
                                            <i class="icon f7-icons">checkmark</i>
                                            <span>Update User</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            const modal = this.app.popup.create({
                content: modalHtml,
                on: {
                    closed: function () {
                        this.destroy();
                    },
                },
            });

            modal.open();
        } catch (error) {
            console.error("Error showing edit modal:", error);
            this.showError("Failed to load user details");
        }
    }

    /**
     * Handle create user form submission
     */
    async handleCreateUser(form) {
        try {
            const formData = new FormData(form);
            const userData = {};

            for (let [key, value] of formData.entries()) {
                userData[key] = value;
            }

            const user = new UserModel(userData);
            await this.createUserUseCase.execute(user);

            this.showSuccess("User created successfully");
            this.app.sheet.close();
            await this.refreshDataTable();
        } catch (error) {
            console.error("Error creating user:", error);
            this.showError(error.message);
        }
    }

    /**
     * Handle update user form submission
     */
    async handleUpdateUser(form) {
        try {
            const userId = form.dataset.userId;
            const formData = new FormData(form);
            const userData = {};

            for (let [key, value] of formData.entries()) {
                if (key === "password" && !value.trim()) {
                    continue; // Skip empty password
                }
                userData[key] = value;
            }

            const user = new UserModel(userData);
            await this.updateUserUseCase.execute(userId, user);

            this.showSuccess("User updated successfully");
            this.app.sheet.close();
            await this.refreshDataTable();
        } catch (error) {
            console.error("Error updating user:", error);
            this.showError(error.message);
        }
    }

    /**
     * Confirm user deletion
     */
    confirmDeleteUser(userId) {
        this.dialog.confirm(
            "Are you sure you want to delete this user?",
            "Delete User",
            () => this.handleDeleteUser(userId)
        );
    }

    /**
     * Handle user deletion
     */
    async handleDeleteUser(userId) {
        try {
            await this.deleteUserUseCase.execute(userId);
            this.showSuccess("User deleted successfully");
            await this.refreshDataTable();
        } catch (error) {
            console.error("Error deleting user:", error);
            this.showError(error.message);
        }
    }

    /**
     * Refresh the data table
     */
    async refreshDataTable() {
        await this.loadUsers();

        // Check if we have users to display
        if (!this.users || this.users.length === 0) {
            // Destroy existing data table if it exists
            if (this.dataTable) {
                this.dataTable.destroy();
                this.dataTable = null;
            }
            this.showEmptyState(true);
            return;
        }

        // Hide empty state and show data table
        this.showEmptyState(false);

        // Populate table body manually
        this.populateTable();

        // If data table doesn't exist, create it (happens when switching from empty state)
        if (!this.dataTable) {
            this.initDataTable();
        }
    }

    /**
     * Show success message
     */
    showSuccess(message) {
        this.toast
            .create({
                text: message,
                position: "top",
                closeTimeout: 3000,
                cssClass: "color-green",
            })
            .open();
    }

    /**
     * Show error message
     */
    showError(message) {
        this.toast
            .create({
                text: message,
                position: "top",
                closeTimeout: 5000,
                cssClass: "color-red",
            })
            .open();
    }

    /**
     * Bind form events for user form page
     */
    bindFormEvents() {
        // Bind save button clicks (both navbar and form button)
        document.addEventListener("click", (e) => {
            if (
                e.target.closest("#save-user-btn") ||
                e.target.closest("#save-user-btn-form")
            ) {
                e.preventDefault();
                this.handleFormSave(e);
            }

            if (e.target.closest("#cancel-user-btn")) {
                e.preventDefault();
                this.handleFormCancel(e);
            }
        });

        // Bind form submission
        const form = document.getElementById("create-user-form");
        if (form) {
            form.addEventListener("submit", (e) => {
                e.preventDefault();
                this.handleFormSave(e);
            });
        }
    }

    /**
     * Initialize form validation
     */
    initializeFormValidation() {
        const form = document.getElementById("create-user-form");
        if (!form) return;

        // Add real-time validation to inputs
        const inputs = form.querySelectorAll("input, select");
        inputs.forEach((input) => {
            input.addEventListener("blur", () => this.validateField(input));
            input.addEventListener("input", () => this.clearFieldError(input));
        });
    }

    /**
     * Validate a single form field
     */
    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name;
        let isValid = true;
        let errorMessage = "";

        // Clear previous errors
        this.clearFieldError(field);

        // Required field validation
        if (field.hasAttribute("required") && !value) {
            isValid = false;
            errorMessage =
                field.dataset.errorMessage || `${fieldName} is required`;
        }

        // Email validation
        if (fieldName === "email" && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                isValid = false;
                errorMessage = "Please enter a valid email address";
            }
        }

        // Phone number validation
        if (fieldName === "phoneNumber" && value) {
            const phoneRegex = /^\+?[\d\s\-()]{10,}$/;
            if (!phoneRegex.test(value)) {
                isValid = false;
                errorMessage = "Please enter a valid phone number";
            }
        }

        if (!isValid) {
            this.showFieldError(field, errorMessage);
        }

        return isValid;
    }

    /**
     * Validate entire form
     */
    validateForm() {
        const form = document.getElementById("create-user-form");
        if (!form) return false;

        const inputs = form.querySelectorAll(
            "input[required], select[required]"
        );
        let isValid = true;

        inputs.forEach((input) => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });

        return isValid;
    }

    /**
     * Show field error
     */
    showFieldError(field, message) {
        const inputWrap = field.closest(".item-input-wrap");
        const errorSpan = inputWrap.querySelector(".input-error-message");

        if (errorSpan) {
            errorSpan.textContent = message;
            errorSpan.style.display = "block";
        }

        inputWrap.classList.add("input-error");
        field.classList.add("input-error");
    }

    /**
     * Clear field error
     */
    clearFieldError(field) {
        const inputWrap = field.closest(".item-input-wrap");
        const errorSpan = inputWrap.querySelector(".input-error-message");

        if (errorSpan) {
            errorSpan.textContent = "";
            errorSpan.style.display = "none";
        }

        inputWrap.classList.remove("input-error");
        field.classList.remove("input-error");
    }

    /**
     * Handle form save
     */
    async handleFormSave(e) {
        e.preventDefault();

        if (!this.validateForm()) {
            this.showError("Please fix the validation errors before saving");
            return;
        }

        const form = document.getElementById("create-user-form");
        const formData = new FormData(form);

        const userData = {
            firstName: formData.get("firstName"),
            lastName: formData.get("lastName"),
            email: formData.get("email"),
            phoneNumber: formData.get("phoneNumber"),
            role: formData.get("role"),
            userType: formData.get("userType"),
            branch: formData.get("branch"),
            account: formData.get("account"),
            group: formData.get("group"),
        };

        try {
            // Show loading
            const toast = this.app.toast.create({
                text: "Creating user...",
                position: "center",
                closeTimeout: 3000,
            });
            toast.open();

            // Create user
            await this.createUserUseCase.execute(userData);

            toast.close();

            // Show success message
            this.showSuccess("User created successfully!");

            // Navigate back to users list
            this.app.views.main.router.back();
        } catch (error) {
            console.error("Error creating user:", error);
            this.showError(error.message || "Failed to create user");
        }
    }

    /**
     * Handle form cancel
     */
    handleFormCancel(e) {
        e.preventDefault();
        this.app.views.main.router.back();
    }
}
