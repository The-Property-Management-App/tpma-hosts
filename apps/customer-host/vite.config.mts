/// <reference types="vitest" />
import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';
import { resolve } from 'node:path';

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/apps/customer-host',
  plugins: [angular()],
  resolve: { tsconfigPaths: true },
  test: {
    name: 'customer-host',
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
      reportsDirectory: '../../coverage/apps/customer-host',
      // Write lcov SF paths relative to the workspace root (apps/<app>/src/...), not this app,
      // so SonarCloud can match them; both hosts otherwise report identical src/app/... paths.
      reporter: ['text', ['lcov', { projectRoot: resolve(import.meta.dirname, '../..') }]],
    },
  },
}));
