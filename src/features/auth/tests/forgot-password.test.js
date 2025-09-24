import { describe, it, expect, vi, beforeEach } from "vitest";
import ForgotPasswordUseCase from "../usecases/forgot-password.usecase";

vi.mock("../../shared/services/rest-api.service", () => ({
    forgotPasswordProvider: vi.fn(),
}));

import { forgotPasswordProvider } from "../../shared/services/rest-api.service";

describe("ForgotPasswordUseCase", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("returns true when provider responds with success", async () => {
        forgotPasswordProvider.mockResolvedValue({ status: 200, code: "0" });
        const uc = new ForgotPasswordUseCase();
        const result = await uc.execute("test@example.com");
        expect(result).toBe(true);
    });

    it("returns false when provider returns null", async () => {
        forgotPasswordProvider.mockResolvedValue(null);
        const uc = new ForgotPasswordUseCase();
        const result = await uc.execute("test@example.com");
        expect(result).toBe(false);
    });
});
