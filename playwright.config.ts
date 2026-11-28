import { defineConfig } from '@playwright/test';

const PORT = 38751;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  use: {
    baseURL: `http://localhost:${String(PORT)}`,
    browserName: 'chromium',
    viewport: { width: 1152, height: 648 },
  },
  webServer: { command: 'pnpm dev', port: PORT, reuseExistingServer: true },
});
