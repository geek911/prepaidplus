import { describe, it, expect, beforeEach } from 'vitest';
import AuthController from '../../src/features/auth/presentation/controllers/auth.controller';

// Minimal DOM setup
beforeEach(() => {
    document.body.innerHTML = `
    <div id="app-root"></div>
    <div class="login-screen" id="login-screen">
      <div class="view"><div class="page"><div class="page-content login-screen-content"></div></div></div>
    </div>
  `;
    // clear any overlays
    const prev = document.getElementById('auth-login-overlay');
    if (prev) prev.remove();
});

describe('AuthController', () => {
    it('shows login screen when not authenticated', async () => {
        // Create a fake app object with loginScreen API stub
        const app = {
            loginScreen: {
                open: (sel) => {
                    // emulate framework7 open by adding a class
                    const el = document.querySelector(sel);
                    if (el) el.classList.add('login-open');
                },
            },
            dialog: {
                preloader: () => ({ close: () => { } }),
            },
            notification: { create: () => ({ open: () => { } }) },
        };

        // instantiate controller (no assignment to avoid unused variable lint)
        new AuthController(app);

        // Wait a tick for ensureAuth to run
        await new Promise((r) => setTimeout(r, 300));

        const loginEl = document.getElementById('login-screen');
        expect(loginEl).toBeTruthy();
        // either opened by framework7 stub or by fallback clone
        const clone = document.getElementById('login-screen-clone');
        const opened = loginEl.classList.contains('login-open') || !!clone;
        expect(opened).toBe(true);
    });
});
