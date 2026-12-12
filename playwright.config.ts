import { defineConfig, devices } from '@playwright/test';

const port = 4322;
const url = `http://127.0.0.1:${port}`;
export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: url, trace: 'retain-on-failure' },
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${port}`,
    url,
    reuseExistingServer: false,
    timeout: 30000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
});
