import { defineConfig } from '@playwright/test';
const size = (name: string, width: number, height: number, touch: boolean) => ({ name, use: { viewport: { width, height }, hasTouch: touch, channel: 'chrome' } });
export default defineConfig({
  testDir: 'tests/screens', workers: 5, timeout: 45_000, reporter: 'line',
  use: { baseURL: 'http://127.0.0.1:3428' },
  webServer: { command: 'npm run start', url: 'http://127.0.0.1:3428', reuseExistingServer: true },
  projects: [size('phone', 390, 844, true), size('tablet', 820, 1180, true), size('desktop', 1440, 900, false)],
});
