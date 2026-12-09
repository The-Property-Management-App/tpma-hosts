/// <reference types="vitest" />
import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';
import viteTsConfigPaths from 'vite-tsconfig-paths';

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/admin-host',
  plugins: [angular(), viteTsConfigPaths()],
  test: {
    name: 'admin-host',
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
