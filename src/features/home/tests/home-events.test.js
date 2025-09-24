import { describe, it, expect, vi, beforeEach } from "vitest";
import EventService from "../../shared/services/event.service";
import HomeController from "../presentation/controllers/home.controller";

describe("HomeController events", () => {
    let app;
    beforeEach(() => {
        // simple app stub
        app = {
            loginScreen: { open: vi.fn() },
        };
        // ensure no token
        localStorage.removeItem("authToken");
    });

    it("shows login screen when verify-auth event emitted and user not logged in", async () => {
        const controller = new HomeController(app);

        // spy on showLoginScreen
        const spy = vi.spyOn(controller, "showLoginScreen");

        // emit verify-auth
        EventService.emitEvent("verify-auth");

        // wait a tick for async handler
        await new Promise((r) => setTimeout(r, 50));

        expect(spy).toHaveBeenCalled();

        controller.destroy();
    });
});
