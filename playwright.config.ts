import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env.PLAYWRIGHT_PORT ?? 4322);
const url = `http://127.0.0.1:${port}`;
export default defineConfig({
  testDir: './tests/e2e',
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: url, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: {
    command: `node ./node_modules/astro/bin/astro.mjs preview --ignore-lock --host 127.0.0.1 --port ${port}`,
    url,
    reuseExistingServer: false,
    timeout: 30000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    ...(process.env.PLAYWRIGHT_CROSS_BROWSER === 'true' ? [
      { name: 'firefox-motion', use: { ...devices['Desktop Firefox'] }, testMatch: 'motion.spec.ts' },
      { name: 'webkit-motion', use: { ...devices['Desktop Safari'] }, testMatch: 'motion.spec.ts' },
    ] : []),
  ],
});
