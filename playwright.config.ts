import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: process.env.GOLURA_E2E_BASE_URL ?? 'http://localhost:3000',
    ...devices['Desktop Chrome'],
    ...(process.env.GOLURA_E2E_CHANNEL
      ? { channel: process.env.GOLURA_E2E_CHANNEL }
      : {}),
  },
  webServer: process.env.GOLURA_E2E_BASE_URL
    ? undefined
    : {
        command: 'pnpm dev',
        url: 'http://localhost:3000/en',
        reuseExistingServer: !process.env.CI,
      },
  reporter: 'list',
});
