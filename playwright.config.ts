import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:5173', browserName: 'chromium', trace: 'retain-on-failure' },
  webServer: {
    command: 'pnpm dev',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: !process.env.CI,
  },
  projects: ['chromium', 'webkit', ...(process.env.INCLUDE_FIREFOX === '1' ? ['firefox'] : [])].map(
    (name) => ({
      name,
      use: { browserName: name as 'chromium' | 'firefox' | 'webkit' },
    }),
  ),
  reporter: 'list',
});
