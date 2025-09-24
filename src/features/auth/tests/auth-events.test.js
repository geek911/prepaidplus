import { describe, it, vi, beforeEach, expect } from "vitest";
import EventService from "../../shared/services/event.service";
import AuthController from "../presentation/controllers/auth.controller";
import LogoutUseCase from "../usecases/logout.usecase";

vi.mock("../usecases/logout.usecase", () => ({
    default: vi.fn().mockImplementation(() => ({
        execute: vi.fn().mockResolvedValue(true),
    })),
}));

describe("AuthController events", () => {
    let app;
    beforeEach(() => {
        app = {
            loginScreen: { open: vi.fn(), close: vi.fn() },
            dialog: {
                preloader: vi.fn(() => ({ close: vi.fn() })),
                confirm: vi.fn(),
            },
            notification: { create: vi.fn(() => ({ open: vi.fn() })) },
        };
    });

    it("responds to logout event by calling LogoutUseCase", async () => {
        const controller = new AuthController(app);

        // Emit logout event via singleton
        EventService.emitEvent("logout");

        // wait a tick
        await new Promise((r) => setTimeout(r, 50));

        // Expect LogoutUseCase to have been instantiated and executed
        const mockCtor = LogoutUseCase;
        expect(mockCtor).toHaveBeenCalled();
        // The mock implementation returns an object with execute: vi.fn()
        const instance =
            mockCtor.mock.results[mockCtor.mock.results.length - 1].value;
        expect(instance.execute).toHaveBeenCalled();

        // cleanup
        controller.destroy?.();
    });
});
