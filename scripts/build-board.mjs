// Composes the presentation board from presentation/screens/*.png.
// Writes presentation/tutornest-workflow-board.html (relative asset paths) and renders
// presentation/tutornest-workflow-board.png at 4800 × 3200.
import { copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launchBrowser } from './browser.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pres = join(root, 'presentation');
copyFileSync(join(root, 'assets', 'brand', 'logo.png'), join(pres, 'logo.png'));

const TOP = [
  ['01-sign-up', 'Sign Up / Choose Role'],
  ['02-profile', 'Set Up Profile'],
  ['03-search', 'Search & Filter Tutors'],
  ['04-details', 'View Details & Reviews'],
  ['05-book', 'Book a Session & Pay'],
  ['06-classroom', 'Join & Learn'],
];
const BOTTOM = [
  ['07-home', 'Home / Dashboard'],
  ['08-bookings', 'Manage Bookings'],
  ['09-progress', 'Track Progress'],
  ['10-chat', 'In-App Chat'],
  ['11-review', 'Rate & Review'],
  ['12-explore', 'Continue Learning'],
];
for (const [f] of [...TOP, ...BOTTOM]) {
  if (!existsSync(join(pres, 'screens', `${f}.png`))) throw new Error(`Missing presentation/screens/${f}.png — run npm run screenshots first.`);
}

const phone = ([file, label], i, offset) => `
  <figure class="item">
    <figcaption><span class="num">${i + offset}</span>${label.replace('&', '&amp;')}</figcaption>
    <div class="phone">
      <span class="btn b1"></span><span class="btn b2"></span><span class="btn b3"></span>
      <div class="screen">
        <div class="status"><span>9:41</span><i class="island"></i><span class="icons"><b></b><b></b><b></b><em></em></span></div>
        <img src="screens/${file}.png" alt="${label.replace('&', '&amp;')} screen" />
      </div>
    </div>
  </figure>`;

const arrow = `<div class="arrow" aria-hidden="true"><svg viewBox="0 0 120 60"><defs><linearGradient id="ag" x1="0" x2="1"><stop offset="0" stop-color="#8B5CF6"/><stop offset="1" stop-color="#4C1D95"/></linearGradient></defs><path d="M6 30 H92" stroke="url(#ag)" stroke-width="12" stroke-linecap="round"/><path d="M80 8 L112 30 L80 52" fill="none" stroke="#4C1D95" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>TutorNest — Learn • Connect • Grow · App Workflow Board</title>
<meta name="viewport" content="width=4800" />
<style>
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 4800px; height: 3200px; }
  body { font-family: Inter, "Segoe UI", Roboto, system-ui, sans-serif; color: #211735; overflow: hidden;
    background: radial-gradient(circle at 12% 8%, #FFFFFF 0, rgba(255,255,255,0) 28%), radial-gradient(circle at 92% 90%, #DDD6FE 0, rgba(221,214,254,0) 30%), linear-gradient(160deg, #F5F3FF 0%, #EDE9FE 55%, #E9E3FD 100%); }
  .board { position: relative; width: 4800px; height: 3200px; padding: 56px 130px 0; }
  header { display: flex; align-items: center; justify-content: space-between; height: 230px; }
  .brand { display: flex; align-items: center; gap: 40px; }
  .brand img { width: 190px; height: 190px; filter: drop-shadow(0 18px 30px rgba(76,29,149,.28)); }
  .brand h1 { font-size: 132px; line-height: 1; font-weight: 900; letter-spacing: -3px; color: #4C1D95; }
  .brand h1 span { color: #6D28D9; }
  .brand p { font-size: 54px; font-weight: 700; color: #6D28D9; margin-top: 14px; letter-spacing: 1px; }
  .meta { text-align: right; }
  .meta .pill { display: inline-block; background: #6D28D9; color: #fff; font-weight: 800; font-size: 40px; padding: 18px 40px; border-radius: 999px; box-shadow: 0 14px 30px rgba(109,40,217,.3); }
  .meta p { font-size: 34px; color: #5B4F72; margin-top: 18px; font-weight: 600; }
  .row-title { display: flex; align-items: center; gap: 24px; font-size: 44px; font-weight: 900; color: #4C1D95; margin: 6px 0 0; letter-spacing: .5px; }
  .row-title::after { content: ""; flex: 1; height: 5px; border-radius: 3px; background: linear-gradient(90deg, #C4B5FD, rgba(196,181,253,0)); }
  .row { display: flex; align-items: flex-start; justify-content: space-between; }
  .item { width: 590px; display: flex; flex-direction: column; align-items: center; }
  figcaption { height: 86px; display: flex; align-items: center; gap: 18px; font-size: 40px; font-weight: 900; color: #211735; white-space: nowrap; letter-spacing: -.3px; }
  .num { display: inline-flex; align-items: center; justify-content: center; width: 62px; height: 62px; border-radius: 50%; background: linear-gradient(135deg, #8B5CF6, #4C1D95); color: #fff; font-size: 32px; font-weight: 900; box-shadow: 0 6px 14px rgba(76,29,149,.3); }
  .phone { position: relative; width: 548px; padding: 16px; border-radius: 78px;
    background: linear-gradient(145deg, #4A3F5E 0%, #1E1729 38%, #120D19 62%, #3A3049 100%);
    box-shadow: inset 0 0 0 3px #5E5373, inset 0 0 0 7px #0D0912, inset 6px 8px 10px rgba(255,255,255,.18), inset -6px -8px 12px rgba(0,0,0,.6), 0 50px 70px -24px rgba(46,16,101,.55), 0 26px 40px rgba(76,29,149,.18); }
  .btn { position: absolute; width: 8px; border-radius: 4px; background: linear-gradient(90deg, #2A2236, #5E5373); }
  .b1 { left: -7px; top: 230px; height: 70px; } .b2 { left: -7px; top: 300px; height: 110px; } .b3 { right: -7px; top: 260px; height: 150px; background: linear-gradient(90deg, #5E5373, #2A2236); }
  .screen { position: relative; width: 100%; border-radius: 62px; overflow: hidden; background: #F5F3FF; display: flex; flex-direction: column; }
  .status { height: 50px; flex: none; display: flex; align-items: center; justify-content: space-between; padding: 6px 42px 0 50px; font-size: 22px; font-weight: 800; color: #211735; background: #F5F3FF; position: relative; }
  .island { position: absolute; left: 50%; top: 10px; transform: translateX(-50%); width: 130px; height: 36px; border-radius: 20px; background: #0B0710; }
  .icons { display: flex; align-items: flex-end; gap: 4px; }
  .icons b { display: block; width: 6px; background: #211735; border-radius: 2px; } .icons b:nth-child(1){height:10px} .icons b:nth-child(2){height:14px} .icons b:nth-child(3){height:18px}
  .icons em { display: block; width: 38px; height: 18px; margin-left: 10px; border-radius: 6px; border: 3px solid #211735; background: linear-gradient(90deg, #211735 72%, transparent 72%); background-clip: content-box; padding: 2px; }
  .screen img { width: 516px; height: 1117px; /* 390 × 844 aspect, nothing cropped */ object-fit: contain; display: block; }
  .arrow { width: 150px; flex: none; align-self: center; margin-top: 92px; display: flex; justify-content: center; }
  .arrow svg { width: 130px; height: 76px; filter: drop-shadow(0 8px 10px rgba(76,29,149,.25)); }
  .journey .row { gap: 0; }
  .features { margin-top: 30px; padding: 0 36px 34px; border-radius: 64px; background: rgba(255,255,255,.62); border: 4px solid #DDD6FE; box-shadow: 0 30px 60px -30px rgba(76,29,149,.35); }
  .features .row-title { margin-top: 14px; }
  .features .row-title small { font-size: 32px; color: #5B4F72; font-weight: 700; letter-spacing: 0; }
  footer { position: absolute; left: 130px; right: 130px; bottom: 22px; display: flex; justify-content: space-between; font-size: 26px; color: #5B4F72; font-weight: 600; }
</style>
</head>
<body>
<main class="board">
  <header>
    <div class="brand">
      <img src="logo.png" alt="TutorNest logo" />
      <div><h1>Tutor<span>Nest</span></h1><p>Learn • Connect • Grow</p></div>
    </div>
    <div class="meta"><span class="pill">Mobile App Workflow</span><p>Expo · React Native · Android-first · Parent demo journey</p></div>
  </header>
  <section class="journey">
    <div class="row-title">Find, Book &amp; Learn — Parent Journey</div>
    <div class="row">${TOP.map((s, i) => phone(s, i, 1) + (i < TOP.length - 1 ? arrow : '')).join('')}</div>
  </section>
  <section class="features">
    <div class="row-title">App Features &amp; Learning Experience <small>Related destinations from the dashboard</small></div>
    <div class="row">${BOTTOM.map((s, i) => phone(s, i, 7)).join('')}</div>
  </section>
  <footer><span>Screens captured from the running Expo Web build at 390 × 844 (2×) using seeded demo data.</span><span>Fictional demo data · Demo payment &amp; classroom</span></footer>
</main>
</body>
</html>
`;
const htmlPath = join(pres, 'tutornest-workflow-board.html');
writeFileSync(htmlPath, html);

const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 4800, height: 3200 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all(Array.from(document.images).map((i) => (i.complete ? null : new Promise((r) => (i.onload = i.onerror = r)))));
});
const overflow = await page.evaluate(() => {
  const board = document.querySelector('.board').getBoundingClientRect();
  const issues = [];
  document.querySelectorAll('figure, .features, footer, header').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.bottom > board.bottom + 1 || r.right > board.right + 1 || r.left < -1) issues.push(`${el.className || el.tagName} ${Math.round(r.right)}x${Math.round(r.bottom)}`);
  });
  const imgs = Array.from(document.images).filter((i) => !i.naturalWidth).map((i) => i.src);
  return { issues, broken: imgs };
});
if (overflow.issues.length || overflow.broken.length) console.warn('Layout check:', overflow);
await page.screenshot({ path: join(pres, 'tutornest-workflow-board.png') });
await browser.close();
console.log('Board written:', htmlPath.replace(root + '/', ''), 'and presentation/tutornest-workflow-board.png');
