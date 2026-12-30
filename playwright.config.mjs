import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://127.0.0.1:4179/church-calendar/', timezoneId: 'America/Los_Angeles', locale: 'pt-BR', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 }, browserName: 'chromium' } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, browserName: 'chromium', isMobile: true, hasTouch: true } },
  ],
  webServer: { command: 'npm run dev -- --host 127.0.0.1 --port 4179 --strictPort', url: 'http://127.0.0.1:4179/church-calendar/', reuseExistingServer: !process.env.CI },
  outputDir: 'test-results',
});
