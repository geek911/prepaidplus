import { describe, it, expect, beforeEach } from 'vitest';
import VerifyLoginUseCase from '../../src/features/auth/usecases/verify-auth.usecase';
import store from '../../src/js/store';

describe('VerifyLoginUseCase', () => {
    beforeEach(() => {
        // reset localStorage and store
        localStorage.clear();
        // hydrate action will read localStorage
        store.state.isLoggedIn = false;
        store.state.token = null;
    });

    it('returns false when no token in localStorage', async () => {
        const usecase = new VerifyLoginUseCase();
        const result = await usecase.execute();
        expect(result).toBe(false);
    });

    it('returns true when token is in localStorage', async () => {
        localStorage.setItem('authToken', 'some-token');
        const usecase = new VerifyLoginUseCase();
        const result = await usecase.execute();
        expect(result).toBe(true);
    });
});
