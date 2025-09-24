import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// Create the mock inside the factory to avoid vi.mock hoisting issues
vi.mock("../../shared/services/rest-api.service", () => ({
    loginProvider: vi.fn(),
}));

import { loginProvider } from "../../shared/services/rest-api.service";
import LoginUseCase from "../usecases/login.usecase";
import LogoutUseCase from "../usecases/logout.usecase";
import UserRequest from "../data/models/user-request.model";
import store from "../../../boostrap/store";

describe("Login & Logout UseCases", () => {
    beforeEach(() => {
        // Clear localStorage and reset store state
        localStorage.clear();
        // Reset spy history
        vi.restoreAllMocks();
    });

    afterEach(() => {
        // reset the mocked provider implementation between tests
        if (loginProvider && loginProvider.mockReset) {
            loginProvider.mockReset();
        }
    });

    it("login succeeds when provider returns data and updates store/localStorage", async () => {
        // Arrange: provider resolves with truthy response
        // Arrange: provider resolves with truthy response
        loginProvider.mockResolvedValue({ user: { id: 1 } });

        const dispatchSpy = vi.spyOn(store, "dispatch");

        const usecase = new LoginUseCase();
        const req = new UserRequest("test@example.com", "password");

        // Act
        const result = await usecase.execute(req);

        // Assert
        expect(result).toBe(true);
        expect(loginProvider).toHaveBeenCalledWith(
            "test@example.com",
            "password"
        );
        expect(dispatchSpy).toHaveBeenCalledWith("login", "fake-jwt-token");
        expect(localStorage.getItem("authToken")).toBe("fake-jwt-token");
    });

    it("login fails when provider returns null and does not update store", async () => {
        // Arrange: provider returns null to indicate failure
        // Arrange: provider returns null to indicate failure
        loginProvider.mockResolvedValue(null);

        const dispatchSpy = vi.spyOn(store, "dispatch");

        const usecase = new LoginUseCase();
        const req = new UserRequest("bad@example.com", "bad");

        // Act
        const result = await usecase.execute(req);

        // Assert
        expect(result).toBe(false);
        expect(loginProvider).toHaveBeenCalledWith("bad@example.com", "bad");
        expect(dispatchSpy).not.toHaveBeenCalledWith(
            "login",
            expect.anything()
        );
        expect(localStorage.getItem("authToken")).toBeNull();
    });

    it("logout clears store and localStorage", async () => {
        // Arrange: set an auth token first
        localStorage.setItem("authToken", "some-token");
        const dispatchSpy = vi.spyOn(store, "dispatch");

        const usecase = new LogoutUseCase();

        // Act
        const result = await usecase.execute();

        // Assert
        expect(result).toBe(true);
        expect(dispatchSpy).toHaveBeenCalledWith("logout");
        expect(localStorage.getItem("authToken")).toBeNull();
    });
});
