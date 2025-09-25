/**
 * User Model
 */
export default class UserModel {
    /**
     * Creates a new User instance
     * @param {Object} data - User data
     */
    constructor(data = {}) {
        this.firstName = data.firstName || "";
        this.lastName = data.lastName || "";
        this.email = data.email || "";
        this.branch = data.branch || "";
        this.account = data.account || "";
        this.createdby = data.createdby || "";
        this.group = data.group || "PrepaidPlus";
        this.password = data.password || "";
        this.role = data.role || "Supervisor";
        this.userType = data.userType || "PrepaidPlus";
        this.currentUserUid = data.currentUserUid || "";
        this.id = data.id || this.generateId();
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    /**
     * Generates a unique ID for the user
     * @returns {string} Unique ID
     */
    generateId() {
        return (
            "user_" +
            Math.random().toString(36).substr(2, 9) +
            Date.now().toString(36)
        );
    }

    /**
     * Validates user data
     * @returns {Object} Validation result
     */
    validate() {
        const errors = [];

        if (!this.firstName.trim()) {
            errors.push("First name is required");
        }

        if (!this.lastName.trim()) {
            errors.push("Last name is required");
        }

        if (!this.email.trim()) {
            errors.push("Email is required");
        } else if (!this.isValidEmail(this.email)) {
            errors.push("Please enter a valid email address");
        }

        if (!this.branch.trim()) {
            errors.push("Branch is required");
        }

        if (!this.account.trim()) {
            errors.push("Account is required");
        }

        if (!this.password.trim()) {
            errors.push("Password is required");
        } else if (this.password.length < 6) {
            errors.push("Password must be at least 6 characters long");
        }

        if (!["Administrator", "Supervisor"].includes(this.role)) {
            errors.push("Role must be Administrator or Supervisor");
        }

        if (!["Merchant", "PrepaidPlus"].includes(this.userType)) {
            errors.push("User type must be Merchant or PrepaidPlus");
        }

        return {
            isValid: errors.length === 0,
            errors,
        };
    }

    /**
     * Validates email format
     * @param {string} email - Email to validate
     * @returns {boolean} Is valid email
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Converts the user to a plain object
     * @returns {Object} Plain object representation
     */
    toJSON() {
        return {
            id: this.id,
            firstName: this.firstName,
            lastName: this.lastName,
            email: this.email,
            branch: this.branch,
            account: this.account,
            createdby: this.createdby,
            group: this.group,
            password: this.password,
            role: this.role,
            userType: this.userType,
            currentUserUid: this.currentUserUid,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
        };
    }

    /**
     * Gets the full name of the user
     * @returns {string} Full name
     */
    getFullName() {
        return `${this.firstName} ${this.lastName}`.trim();
    }
}
