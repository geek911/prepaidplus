import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['src/features/**/tests/**/*.test.{js,ts}'],
        environment: 'jsdom',
        globals: true,
    },
});
