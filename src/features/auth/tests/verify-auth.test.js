import { describe, it, expect } from 'vitest';
import VerifyAuthUseCase from '../usecases/verify-auth.usecase';

describe('VerifyAuthUseCase', () => {
    it('returns false when no token is present', async () => {
        // Ensure no token in localStorage
        localStorage.removeItem('authToken');
        const usecase = new VerifyAuthUseCase();
        const result = await usecase.execute();
        expect(result).toBe(false);
    });
});
