// Launch Chromium for scripts. Uses Playwright's own browser (`npx playwright install chromium`),
// or CHROMIUM_PATH when set (e.g. a preinstalled Chromium in CI).
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';

export async function launchBrowser() {
  const candidates = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium'].filter(Boolean);
  try {
    return await chromium.launch();
  } catch (err) {
    for (const executablePath of candidates) {
      if (existsSync(executablePath)) return chromium.launch({ executablePath });
    }
    throw err;
  }
}
