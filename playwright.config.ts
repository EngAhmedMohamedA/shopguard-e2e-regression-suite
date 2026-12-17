import { defineConfig, devices } from '@playwright/test';

const environments: Record<string, string> = {
  local: 'http://localhost:3000',
  ...(process.env.STAGING_BASE_URL ? { staging: process.env.STAGING_BASE_URL } : {}),
};
const envName = process.env.TEST_ENV ?? 'local';
if (!(envName in environments)) {
  throw new Error(`Unknown or unconfigured TEST_ENV "${envName}". Choose local, or set STAGING_BASE_URL before choosing staging.`);
}

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }], ['json', { outputFile: 'test-results/results.json' }]],
  outputDir: 'test-results',
  use: {
    baseURL: environments[envName],
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    { name: 'regression', dependencies: ['setup'], testMatch: /.*\.spec\.ts/, grep: /@regression/, use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/customer.json' } },
    { name: 'smoke', dependencies: ['setup'], testMatch: /.*\.spec\.ts/, grep: /@smoke/, use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/customer.json' } },
  ],
  metadata: { testEnvironment: envName },
});
