// Regenerates bundled original artwork: node scripts/generate-assets.mjs
// Requires Playwright's Chromium (dev dependency) for SVG -> PNG rendering.
import { launchBrowser } from './browser.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { logoSvg, portraitSvg, PORTRAITS } from './assets-svg.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (p) => join(root, 'assets', p);

async function render(page, svg, size, file, bg = 'transparent') {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:${bg}">${svg}</body></html>`);
  mkdirSync(dirname(file), { recursive: true });
  await page.locator('svg').screenshot({ path: file, omitBackground: bg === 'transparent' });
}

const browser = await launchBrowser();
const page = await browser.newPage();
await render(page, logoSvg(1024), 1024, out('brand/logo.png'));
await render(page, logoSvg(1024), 1024, out('images/icon.png'));
await render(page, logoSvg(512), 512, out('images/splash-icon.png'));
await render(page, logoSvg(48), 48, out('images/favicon.png'));
await render(page, logoSvg(1024, { background: false }), 1024, out('images/android-icon-foreground.png'));
await render(page, logoSvg(1024, { background: false }), 1024, out('images/android-icon-monochrome.png'));
writeFileSync(out('brand/logo.svg'), logoSvg(512));
for (const [id, p] of Object.entries(PORTRAITS)) {
  await render(page, portraitSvg(p, 512), 512, out(`portraits/${id}.png`));
}
await browser.close();
console.log('Assets generated');
