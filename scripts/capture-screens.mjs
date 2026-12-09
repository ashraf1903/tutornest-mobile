// Captures the 12 presentation screens from the Expo Web app.
// Default: serves the production export in ./dist (run `npx expo export -p web` first).
// To use a running dev server instead: APP_URL=http://localhost:8081 node scripts/capture-screens.mjs
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './browser.mjs';
import { serveDist } from './serve-dist.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'presentation', 'screens');
const server = process.env.APP_URL ? null : await serveDist(join(root, 'dist'), 8090);
const APP = process.env.APP_URL ?? 'http://localhost:8090';
mkdirSync(outDir, { recursive: true });

const browser = await launchBrowser();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await context.newPage();
page.on('pageerror', (e) => console.warn('page error:', e.message));

const byId = (id) => page.getByTestId(id).filter({ visible: true }).first();
const tap = async (id) => { await byId(id).waitFor({ state: 'visible', timeout: 30000 }); await byId(id).click(); };

async function settle(extra = 400) {
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await page.evaluate(async () => {
    await document.fonts.ready;
    const imgs = Array.from(document.images);
    await Promise.all(imgs.map((img) => (img.complete && img.naturalWidth > 0 ? null : new Promise((r) => { img.onload = img.onerror = r; setTimeout(r, 5000); }))));
  });
  await page.waitForTimeout(extra);
}

async function shot(name) {
  await settle();
  await page.screenshot({ path: join(outDir, `${name}.png`) });
  console.log('captured', name);
}

await page.goto(APP, { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.clear());
await page.goto(`${APP}/welcome`, { waitUntil: 'networkidle' });

// 1. Sign Up / Choose Role
await tap('get-started');
await tap('role-parent');
await shot('01-sign-up');

// 2. Set Up Profile
await tap('continue-role');
await byId('field-name').waitFor();
await shot('02-profile');

// 7. Home / Dashboard
await tap('save-profile');
await byId('greeting').waitFor();
await shot('07-home');

// 3. Search & Filter Tutors
await tap('quick-find');
await byId('tutor-card-priya-sharma').waitFor();
await tap('mode-online');
await shot('03-search');

// 4. View Details & Reviews
await tap('tutor-card-priya-sharma');
await byId('tutor-name').waitFor();
await shot('04-details');

// 5. Book a Session & Pay
await tap('book-session');
await byId('pay-confirm').waitFor();
await page.locator('[data-testid^="slot-"]').filter({ visible: true }).first().click();
await tap('book-mode-online');
await shot('05-book');

// 6. Join & Learn
await tap('pay-confirm');
await byId('session-confirmed').waitFor({ timeout: 20000 });
await tap('open-classroom');
await byId('lesson-stage').waitFor();
await page.waitForTimeout(6500); // let the lesson video draw its fractions
await shot('06-classroom');

// 11. Rate & Review
await tap('end-call');
await tap('confirm-ok');
await byId('session-completed').waitFor({ timeout: 20000 });
await tap('star-5');
await byId('review-text').fill('Priya explained fractions with clear visuals. Kavin enjoyed the class!');
await shot('11-review');
await tap('submit-review');
await byId('review-done').waitFor();

// 8. Manage Bookings
await page.goto(`${APP}/home`, { waitUntil: 'networkidle' });
await tap('quick-bookings');
await byId('bookings-tab-upcoming').waitFor();
await shot('08-bookings');

// 9. Track Progress
await page.goto(`${APP}/home`, { waitUntil: 'networkidle' });
await tap('quick-progress');
await byId('performance-score').waitFor();
await shot('09-progress');

// 10. In-App Chat
await page.goto(`${APP}/home`, { waitUntil: 'networkidle' });
await tap('quick-messages');
await tap('thread-th-priya');
await byId('compose-input').waitFor();
await byId('compose-input').fill('Thank you! Same time next week?');
await shot('10-chat');

// 12. Continue Learning
await page.goto(`${APP}/home`, { waitUntil: 'networkidle' });
await tap('explore-more');
await byId('explore-subject-Mathematics').waitFor();
await shot('12-explore');

await browser.close();
server?.close();
console.log(`Screens saved to ${outDir}`);
