/// <reference types="node" />
import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

/**
 * Web smoke tests run against the production web export (`npx expo export -p web`).
 * Set APP_URL to test a running dev server instead (e.g. http://localhost:8081).
 */
const localChromium = !process.env.PW_USE_DOWNLOADED && existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
const baseURL = process.env.APP_URL ?? 'http://localhost:8091';

export default defineConfig({
  testDir: './tests',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'off',
    launchOptions: localChromium ? { executablePath: localChromium } : {},
  },
  projects: [
    { name: 'mobile', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, isMobile: false, hasTouch: true } },
    { name: 'laptop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 820 } }, testMatch: /(responsive|live-tutor|explore-learn|dashboards)\.spec\.ts/ },
  ],
  webServer: process.env.APP_URL
    ? undefined
    : { command: 'node scripts/serve-dist.mjs dist 8091', url: 'http://localhost:8091', reuseExistingServer: true, timeout: 30_000 },
});
