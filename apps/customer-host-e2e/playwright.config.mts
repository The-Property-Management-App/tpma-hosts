import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';
import { nxE2EPreset } from '@nx/playwright/preset';

const envFile = join(import.meta.dirname, '.env.e2e');
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

const baseURL = process.env['BASE_URL'] || 'http://localhost:4200';
const recordAllVideos = process.env['PW_VIDEO'] === 'on';

export default defineConfig({
  ...nxE2EPreset(import.meta.dirname, { testDir: './src' }),
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: recordAllVideos ? 'on' : 'retain-on-failure',
  },
  projects: [{
    name: "chromium", use: {...devices["Desktop Chrome"]},
  }]
})

    //
    // {
    //   name: "firefox",
    //   use: { ...devices["Desktop Firefox"] },
    // },
    //
    // {
    //   name: "webkit",
    //   use: { ...devices["Desktop Safari"] },
    // },

    // Uncomment for mobile browsers support
    /* {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],
});
*/
