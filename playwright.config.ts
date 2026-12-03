import { defineConfig, devices } from '@playwright/test';
import { TEST_ENV } from './tests/e2e/test-env';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 45_000,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    baseURL: TEST_ENV.APP_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npx tsx tests/helpers/start-test-stack.ts',
    url: TEST_ENV.APP_URL,
    timeout: 180_000,
    reuseExistingServer: false,
  },
});
