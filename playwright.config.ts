import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/browser',
  // Semua berkas memakai satu database lokal, jadi dijalankan berurutan.
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  webServer: { command: 'npm run dev', url: 'http://localhost:4321', reuseExistingServer: true },
  use: {
    baseURL: 'http://localhost:4321',
    channel: 'chrome',
    viewport: { width: 360, height: 740 },
    locale: 'id-ID',
    timezoneId: 'Asia/Jakarta',
    trace: 'retain-on-failure',
  },
});
