/// <reference types="vitest" />
import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/apps/admin-host',
  plugins: [angular()],
  resolve: { tsconfigPaths: true },
  test: {
    name: 'admin-host',
    // jsdom + axe + Angular first render are CPU-heavy; CI shares the runner with coverage and parallel Nx tasks.
    testTimeout: 15_000,
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test-setup.ts'],
    include: ['src/**/*.spec.ts'],
    reporters: ['default'],
    coverage: {
      enabled: !!process.env.CI,
      provider: 'v8',
      reportsDirectory: '../../coverage/apps/admin-host',
      reporter: ['text', 'lcov'],
    },
  },
}));
