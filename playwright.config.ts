import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  timeout: 180000,
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: process.env.ENTIMO_TEST_URL || 'http://localhost:3000',
    headless: true,
    launchOptions: {
      args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
    },
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
  ],
  webServer: {
    command: process.env.ENTIMO_TEST_URL
      ? `npm run start -- --port ${new URL(process.env.ENTIMO_TEST_URL).port || '3000'}`
      : 'npm run start',
    url: `${process.env.ENTIMO_TEST_URL || 'http://localhost:3000'}/mn`,
    reuseExistingServer: !process.env.CI && !process.env.ENTIMO_TEST_URL,
    timeout: 60000,
  },
});
