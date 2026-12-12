// Records the demo videos in presentation/videos/ from the Expo Web app (one MP4 per flow in
// docs/USER_FLOWS.md, plus 00-full-demo.mp4 joining the phone videos).
// Default: serves the production export in ./dist (run `npx expo export -p web` first).
// To use a running dev server instead: APP_URL=http://localhost:8081 node scripts/record-demos.mjs
// Record only some videos: node scripts/record-demos.mjs 03 08
// Needs ffmpeg on PATH (or FFMPEG=path\to\ffmpeg.exe); without it the raw .webm files are kept.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './browser.mjs';
import { serveDist } from './serve-dist.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'presentation', 'videos');
const work = mkdtempSync(join(tmpdir(), 'tutornest-videos-'));
const FFMPEG = process.env.FFMPEG ?? 'ffmpeg';
const hasFfmpeg = spawnSync(FFMPEG, ['-version']).status === 0;
const server = process.env.APP_URL ? null : await serveDist(join(root, 'dist'), 8092);
const APP = process.env.APP_URL ?? 'http://localhost:8092';
const PHONE = { width: 390, height: 844 };
const LAPTOP = { width: 1366, height: 820 };
mkdirSync(outDir, { recursive: true });

// Tap ripples, step captions and title cards, re-installed on every page load.
function overlays() {
  const css = `
    .tn-tap{position:fixed;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(109,40,217,.35);
      border:2px solid rgba(109,40,217,.85);pointer-events:none;z-index:2147483647;animation:tn-tap .6s ease-out forwards}
    @keyframes tn-tap{from{transform:scale(.4);opacity:1}to{transform:scale(1.4);opacity:0}}
    #tn-caption{position:fixed;left:50%;bottom:var(--tn-bottom,92px);transform:translateX(-50%);max-width:88%;padding:9px 16px;
      border-radius:999px;background:rgba(32,16,64,.9);color:#fff;font:600 14px/1.3 system-ui,'Segoe UI',sans-serif;text-align:center;
      box-shadow:0 6px 20px rgba(0,0,0,.25);pointer-events:none;z-index:2147483646;transition:opacity .25s}
    #tn-title{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:32px;
      background:linear-gradient(160deg,#7C3AED,#4C1D95);color:#fff;font-family:system-ui,'Segoe UI',sans-serif;text-align:center;
      z-index:2147483647;transition:opacity .5s}
    #tn-title .k{font-size:13px;letter-spacing:.18em;text-transform:uppercase;opacity:.8}
    #tn-title .t{font-size:32px;font-weight:800;line-height:1.15}
    #tn-title .s{font-size:16px;opacity:.9;max-width:520px;line-height:1.4}`;
  const install = () => {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    if (window.innerWidth >= 900) document.documentElement.style.setProperty('--tn-bottom', '28px'); // no bottom tab bar
    document.addEventListener('pointerdown', (e) => {
      const d = document.createElement('div');
      d.className = 'tn-tap';
      d.style.left = `${e.clientX}px`;
      d.style.top = `${e.clientY}px`;
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 700);
    }, true);
    const saved = sessionStorage.getItem('tn-caption');
    if (saved) window.__tnCaption(saved);
  };
  window.__tnCaption = (text) => {
    sessionStorage.setItem('tn-caption', text ?? '');
    let el = document.getElementById('tn-caption');
    if (!text) return el?.remove();
    if (!el) {
      el = document.createElement('div');
      el.id = 'tn-caption';
      document.body.appendChild(el);
    }
    el.textContent = text;
  };
  window.__tnTitle = (kicker, title, sub) => {
    const el = document.createElement('div');
    el.id = 'tn-title';
    for (const [cls, text] of [['k', kicker], ['t', title], ['s', sub]]) {
      const p = document.createElement('div');
      p.className = cls;
      p.textContent = text;
      el.appendChild(p);
    }
    document.body.appendChild(el);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
}

// Speaker + microphone stand-ins for the voice tutor (as in tests/fakes.ts), with speech that lasts
// long enough to read each reply. The learner "speaks" through window.__say.
function speechFakes() {
  const state = { speaking: false, queue: [] };
  window.__say = (t) => state.queue.push(t);
  const synth = {
    speaking: false, pending: false, paused: false, onvoiceschanged: null,
    speak(u) {
      state.speaking = synth.speaking = true;
      setTimeout(() => u.onstart?.(new Event('start')), 20);
      setTimeout(() => {
        if (!state.speaking) return;
        state.speaking = synth.speaking = false;
        u.onend?.(new Event('end'));
      }, Math.min(6500, Math.max(1200, u.text.length * 45)));
    },
    cancel() { state.speaking = synth.speaking = false; },
    pause() {}, resume() {}, getVoices: () => [], addEventListener() {}, removeEventListener() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  class FakeRecognition {
    lang = 'en'; interimResults = false; continuous = false; maxAlternatives = 1;
    onresult = null; onerror = null; onend = null; timer = null;
    start() {
      this.timer = setInterval(() => {
        const t = state.queue.shift();
        if (t === undefined) return;
        clearInterval(this.timer);
        this.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: t }], { isFinal: true })] });
        this.onend?.();
      }, 80);
    }
    stop() { this.abort(); }
    abort() { if (this.timer) clearInterval(this.timer); }
  }
  Object.defineProperty(window, 'webkitSpeechRecognition', { value: FakeRecognition, configurable: true });
  Object.defineProperty(window, 'SpeechRecognition', { value: FakeRecognition, configurable: true });
}

/** Helpers bound to one recording page. */
function actions(page, viewport) {
  const pause = (ms) => page.waitForTimeout(ms);
  const byId = (id) => page.getByTestId(id).filter({ visible: true }).first();
  const caption = (text) => page.evaluate((t) => window.__tnCaption(t), text);
  const click = async (locator, after = 900) => {
    await locator.waitFor({ state: 'visible', timeout: 30000 });
    await locator.scrollIntoViewIfNeeded();
    await pause(400);
    await locator.click();
    await pause(after);
  };
  const tap = (id, after) => click(byId(id), after);
  const type = async (id, text) => {
    await tap(id, 200);
    await byId(id).pressSequentially(text, { delay: 65 });
    await pause(600);
  };
  const scroll = async (dy, steps = 18) => {
    await page.mouse.move(viewport.width / 2, viewport.height / 2);
    for (let i = 0; i < steps; i++) {
      await page.mouse.wheel(0, dy / steps);
      await pause(35);
    }
    await pause(600);
  };
  const show = async (id, text, hold = 2200) => {
    if (text) await caption(text);
    const el = byId(id);
    await el.waitFor({ state: 'visible', timeout: 30000 });
    await el.evaluate((n) => n.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    await pause(hold);
  };
  const signUp = async (role, slow) => {
    const wait = slow ? 1000 : 150;
    await tap('get-started', wait);
    await tap(`role-${role}`, wait);
    await tap('continue-role', wait);
    await byId('field-name').waitFor();
    if (slow) {
      await caption('The profile is pre-filled for the demo');
      await pause(1200);
      await scroll(500);
    }
    await tap('save-profile', wait);
    await byId('greeting').waitFor({ timeout: 20000 });
  };
  const toHome = async () => {
    for (let i = 0; i < 4 && !(await byId('tab-home').isVisible().catch(() => false)); i++) await tap('header-back', 700);
    if (!(await byId('tab-home').isVisible().catch(() => false))) await page.goto(`${APP}/home`, { waitUntil: 'networkidle' });
  };
  return { page, pause, byId, caption, click, tap, type, scroll, show, signUp, toHome };
}

const welcome = async ({ page, byId }) => {
  await page.goto(`${APP}/welcome`, { waitUntil: 'networkidle', timeout: 120000 });
  await byId('get-started').waitFor({ timeout: 60000 });
};
const parentHome = async (a) => {
  await welcome(a);
  await a.signUp('parent', false);
};

const SCENES = [
  {
    file: '01-parent-signup-dashboard', title: 'Parent sign-up & dashboard', sub: 'Get Started, choose a role, save the profile and explore the Parent dashboard',
    setup: welcome,
    async run(a) {
      await a.caption('Tap Get Started and choose a role');
      await a.pause(1200);
      await a.signUp('parent', true);
      await a.caption('Hello, Parent! — the Parent dashboard');
      await a.pause(2200);
      await a.show('child-hero', "Kavin's class, next session and stats");
      await a.show('weekly-minutes', 'Weekly study minutes');
      await a.show('activity-feed', 'Recent activity from tutors');
      await a.show('homework-panel', 'Homework due this week');
      await a.caption('Tick homework as done — it is saved on the device');
      await a.tap('homework-hw-1', 2000);
    },
  },
  {
    file: '02-find-and-book-tutor', title: 'Find & book a tutor', sub: 'Search, filter, compare tutors and book a session with a demo payment',
    setup: parentHome,
    async run(a) {
      await a.caption('Home → Find a Tutor');
      await a.tap('quick-find', 1200);
      await a.caption('Search by subject');
      await a.type('tutor-search', 'Mathematics');
      await a.caption('Combine Class and Mode filters');
      await a.tap('class-11-12', 900);
      await a.tap('mode-home', 1800);
      await a.caption('Reset filters to see every tutor');
      await a.tap('reset-filters', 1500);
      await a.caption('Open Priya Sharma — 4.8 ★, B.Sc Mathematics');
      await a.tap('tutor-card-priya-sharma', 2000);
      await a.caption('About · Reviews · Slots');
      await a.tap('detail-tab-reviews', 1800);
      await a.tap('detail-tab-slots', 1800);
      await a.tap('detail-tab-about', 800);
      await a.caption('Book a session');
      await a.tap('book-session', 1200);
      await a.caption('Pick the subject, date and time');
      await a.click(a.page.locator('[data-testid^="slot-"]').filter({ visible: true }).first(), 1000);
      await a.caption('Choose Online or Home Visit');
      await a.tap('book-mode-online', 1200);
      await a.caption('Demo payment — no card details are collected');
      await a.show('pay-confirm', null, 1500);
      await a.tap('pay-confirm', 600);
      await a.byId('session-confirmed').waitFor({ timeout: 20000 });
      await a.caption('Session Confirmed!');
      await a.pause(3000);
    },
  },
  {
    file: '03-classroom-voice-tutor', title: 'Live class with the voice tutor', sub: 'Lesson video, then a spoken conversation with Priya answered from Simple English Wikipedia',
    init: speechFakes,
    setup: parentHome,
    async run(a) {
      const { page } = a;
      const status = (re) => page.waitForFunction((src) => {
        const el = [...document.querySelectorAll('[data-testid="tutor-status"]')].find((e) => e.offsetParent);
        return !!el && new RegExp(src).test(el.textContent ?? '');
      }, re.source, { timeout: 60000 });
      const showLast = async (hold) => {
        await page.getByTestId('tutor-line').filter({ visible: true }).last().evaluate((n) => n.scrollIntoView({ behavior: 'smooth', block: 'center' }));
        await a.pause(hold);
      };
      const say = async (text, hold = 3500) => {
        await status(/Listening/);
        await a.caption(`Learner says: “${text}”`);
        await a.pause(900);
        await page.evaluate((t) => window.__say(t), text);
        await page.waitForFunction(() => {
          const el = [...document.querySelectorAll('[data-testid="tutor-status"]')].find((e) => e.offsetParent);
          return !el || !/Listening/.test(el.textContent ?? '');
        }, null, { timeout: 30000 });
        await status(/Listening/);
        await showLast(hold);
      };
      await a.caption('Bookings → Join class');
      await a.tap('tab-bookings', 1200);
      await a.tap('join-bk-seed-upcoming', 1500);
      await a.byId('tutor-panel').waitFor();
      await a.caption('Play lesson — a recorded, narrated lesson for the booked subject');
      await a.tap('toggle-lesson', 6000);
      await a.caption('Start talking with Priya (the lesson pauses)');
      await a.show('start-tutor', null, 600);
      await a.tap('start-tutor', 500);
      await status(/Listening/);
      await showLast(1500);
      await say('I’m Arun', 2500);
      await say('What is a fraction?', 4500);
      await a.caption('Answer from Simple English Wikipedia, with a source link');
      await a.pause(2500);
      await say('Tell me more', 4000);
      await say('Can you give an example?', 4000);
      await say('What is my name?', 3000);
      await a.caption('Finish class → confirm');
      await a.tap('end-call', 1200);
      await a.tap('confirm-ok', 600);
      await a.byId('session-completed').waitFor({ timeout: 20000 });
      await a.caption('The booking is now Completed');
      await a.pause(2500);
    },
  },
  {
    file: '04-subject-lessons', title: 'A narrated lesson for every subject', sub: 'Book Tamil with Divya Natarajan and play the உயிரெழுத்துகள் (vowels) lesson',
    setup: parentHome,
    async run(a) {
      await a.caption('Find a Tutor → Divya Natarajan (Tamil)');
      await a.tap('quick-find', 1200);
      await a.tap('tutor-card-divya-natarajan', 2000);
      await a.caption('Book a Tamil session');
      await a.tap('book-session', 1200);
      await a.click(a.page.getByRole('button', { name: 'Tamil', exact: true }).filter({ visible: true }).first(), 1000);
      await a.click(a.page.locator('[data-testid^="slot-"]').filter({ visible: true }).first(), 900);
      await a.tap('book-mode-online', 900);
      await a.show('pay-confirm', null, 800);
      await a.tap('pay-confirm', 600);
      await a.byId('session-confirmed').waitFor({ timeout: 20000 });
      await a.pause(1500);
      await a.caption('Open the classroom');
      await a.tap('open-classroom', 600);
      await a.byId('lesson-title').waitFor();
      await a.caption('The Tamil lesson: உயிரெழுத்துகள் (vowels)');
      await a.pause(2000);
      await a.caption('Play lesson — narrated recording');
      await a.tap('toggle-lesson', 8000);
      await a.show('lesson-source', 'Lesson source link', 3000);
    },
  },
  {
    file: '05-rate-and-review', title: 'Rate & review', sub: 'Rate the finished class and see the review on the tutor’s profile',
    async setup(a) {
      await parentHome(a);
      await a.tap('tab-bookings', 100);
      await a.tap('join-bk-seed-upcoming', 300);
      await a.tap('end-call', 300);
      await a.tap('confirm-ok', 100);
      await a.byId('session-completed').waitFor({ timeout: 20000 });
    },
    async run(a) {
      await a.caption('Session Completed! — how was it?');
      await a.pause(2000);
      await a.caption('Tap the stars');
      await a.tap('star-5', 1000);
      await a.caption('Write an optional review');
      await a.type('review-text', 'Priya explained fractions with clear visuals. Kavin enjoyed the class!');
      await a.tap('submit-review', 600);
      await a.byId('review-done').waitFor();
      await a.caption('Saved — one review per session');
      await a.pause(2200);
      await a.caption('See Priya’s reviews: yours is on top, now 121 reviews');
      await a.tap('view-reviews', 600);
      await a.byId('reviews-panel').waitFor();
      await a.pause(3500);
    },
  },
  {
    file: '06-manage-bookings', title: 'Manage bookings', sub: 'Reschedule, cancel with confirmation, and complete a home visit',
    async setup(a) {
      await parentHome(a);
      await a.page.goto(`${APP}/tutors/rahul-verma`, { waitUntil: 'networkidle' });
      await a.tap('book-session', 200);
      await a.click(a.page.locator('[data-testid^="slot-"]').filter({ visible: true }).first(), 200);
      await a.tap('pay-confirm', 200);
      await a.byId('session-confirmed').waitFor({ timeout: 20000 });
      await a.tap('go-bookings', 300);
      await a.byId('reschedule-bk-seed-upcoming').waitFor();
    },
    async run(a) {
      const { page } = a;
      await a.caption('Upcoming bookings');
      await a.pause(2000);
      await a.caption('Reschedule → pick a new open slot');
      await a.tap('reschedule-bk-seed-upcoming', 1200);
      const sheet = a.byId('reschedule-sheet');
      await a.click(sheet.getByRole('button', { name: /[1-9]\d* slots available$/ }).nth(1), 1000);
      await a.click(sheet.locator('[data-testid^="slot-"]').first(), 1000);
      await a.tap('confirm-reschedule', 600);
      await page.getByText(/Rescheduled to/).first().waitFor();
      await a.caption('Moved — the old slot is released');
      await a.pause(2500);
      await a.caption('Cancel asks for confirmation');
      await a.tap('cancel-bk-seed-upcoming', 1500);
      await a.tap('confirm-cancel', 1000);
      await a.tap('cancel-bk-seed-upcoming', 1200);
      await a.tap('confirm-ok', 600);
      await page.getByText(/Booking cancelled/).first().waitFor();
      await a.pause(2000);
      await a.caption('Home visit: open the booking → Mark completed');
      const card = page.locator('[data-testid^="booking-bk-"]').filter({ hasText: 'Rahul Verma' }).filter({ visible: true }).first();
      await a.click(card.getByRole('button').first(), 1500);
      await a.click(card.locator('[data-testid^="complete-"]'), 600);
      await a.byId('session-completed').waitFor({ timeout: 20000 });
      await a.caption('Completed — ready for a review');
      await a.pause(2500);
      await a.toHome();
      await a.caption('History: completed and cancelled sessions');
      await a.tap('tab-bookings', 1000);
      await a.tap('bookings-tab-completed', 3500);
    },
  },
  {
    file: '07-chat', title: 'Chat with tutors', sub: 'Send a message — it is still there after a refresh',
    setup: parentHome,
    async run(a) {
      await a.caption('Chat tab — demo online status');
      await a.tap('tab-chat', 1500);
      await a.tap('thread-th-priya', 1500);
      await a.caption('Type and send a message');
      await a.type('compose-input', 'Can we cover algebra next time?');
      await a.tap('send-message', 2000);
      await a.caption('Refresh the app…');
      await a.pause(1000);
      await a.page.reload({ waitUntil: 'networkidle' });
      await a.byId('message-list').getByText('Can we cover algebra next time?', { exact: true }).waitFor();
      await a.caption('…the message is still there');
      await a.pause(3000);
    },
  },
  {
    file: '08-progress', title: 'Learning progress', sub: 'Performance score, weekly chart, attendance, assignments and topic mastery',
    setup: parentHome,
    async run(a) {
      await a.caption('Home → Progress');
      await a.tap('quick-progress', 600);
      await a.byId('performance-score').waitFor();
      await a.caption('87% performance score');
      await a.pause(2200);
      await a.show('progress-chart', 'Weekly scores chart');
      await a.show('stat-attendance', 'Attendance, assignments and topic mastery');
      await a.caption('Topic mastery by subject');
      await a.scroll(700, 24);
      await a.pause(2500);
    },
  },
  {
    file: '09-explore-and-learn', title: 'Explore & learn', sub: 'Tamil Nadu curriculum by class, Wikipedia subject pages and topics, then tutors for that subject',
    setup: parentHome,
    async run(a) {
      await a.caption('Home → Explore More');
      await a.tap('explore-more', 1500);
      await a.caption('Tamil Nadu curriculum: subjects change with the class');
      await a.tap('curriculum-class-2', 1800);
      await a.tap('curriculum-class-10', 1800);
      await a.caption('Class 11–12: pick a higher-secondary group');
      await a.tap('curriculum-class-11', 1200);
      await a.tap('curriculum-group-commerce', 2200);
      await a.caption('Class 7 → Science');
      await a.tap('curriculum-class-7', 1200);
      await a.tap('explore-subject-Science', 600);
      await a.byId('overview-summary').waitFor({ timeout: 45000 });
      await a.caption('Overview from Wikipedia, with source');
      await a.pause(3000);
      await a.show('curriculum-practice', 'Class 7 practice topics from the TN textbook', 3000);
      await a.caption('Search any topic');
      await a.type('learn-search', 'photosynthesis');
      await a.tap('learn-search-go', 600);
      const result = a.page.getByTestId('search-result').filter({ visible: true }).first();
      await result.waitFor({ timeout: 45000 });
      await a.pause(1500);
      await a.click(result, 600);
      await a.byId('topic-title').filter({ hasText: 'Photosynthesis' }).waitFor({ timeout: 45000 });
      await a.show('topic-title', null, 3000);
      await a.caption('Find tutors for this subject');
      await a.tap('find-subject-tutors', 3000);
    },
  },
  {
    file: '10-student-dashboard', title: 'Student dashboard', sub: 'XP, level, streak, daily goals, badges and classes',
    setup: welcome,
    async run(a) {
      await a.caption('Sign up as a Student');
      await a.pause(1000);
      await a.signUp('student', true);
      await a.caption('Hello, Student!');
      await a.pause(2000);
      await a.show('student-hero', 'Level, XP and day streak');
      await a.show('goals-panel', 'Today’s goals');
      await a.caption('Tick a goal — the progress bar fills');
      await a.tap('goal-g-1', 2000);
      await a.show('badges-panel', 'Earned and locked badges');
      await a.caption('My Classes');
      await a.tap('tab-bookings', 3000);
    },
  },
  {
    file: '11-tutor-dashboard', title: 'Tutor dashboard', sub: 'Earnings, booking requests, students and the teaching schedule',
    setup: welcome,
    async run(a) {
      await a.caption('Sign up as a Tutor');
      await a.pause(1000);
      await a.signUp('tutor', true);
      await a.caption('Hello, Tutor!');
      await a.pause(2000);
      await a.show('tutor-hero', 'Demo earnings, payout and rating');
      await a.show('requests-panel', 'New booking requests');
      await a.caption('Accept → added to the teaching schedule');
      await a.tap('accept-rq-1', 2000);
      await a.caption('Decline → request removed');
      await a.tap('decline-rq-2', 2000);
      await a.show('students-panel', 'My students and their progress');
      await a.caption('Bookings → Teaching Schedule');
      await a.tap('tab-bookings', 3000);
    },
  },
  {
    file: '12-profile-and-reset', title: 'Profile & Reset Demo Data', sub: 'Edit the profile, then restore the original demo',
    setup: parentHome,
    async run(a) {
      await a.caption('Profile tab');
      await a.tap('tab-profile', 1800);
      await a.caption('Edit Profile');
      await a.tap('edit-profile', 1000);
      await a.byId('field-name').fill('');
      await a.type('field-name', 'Anitha K');
      await a.tap('save-profile', 600);
      await a.byId('profile-name').waitFor();
      await a.caption('Saved');
      await a.pause(2000);
      await a.caption('Reset Demo Data — asks for confirmation');
      await a.tap('reset-demo', 1500);
      await a.tap('confirm-ok', 600);
      await a.byId('get-started').waitFor({ timeout: 20000 });
      await a.caption('Back to the welcome screen with fresh demo data');
      await a.pause(3000);
    },
  },
  {
    file: '13-laptop-layout', title: 'Laptop layout', sub: 'Wide screens get a sidebar and multi-column grids', viewport: LAPTOP,
    setup: parentHome,
    async run(a) {
      await a.caption('Sidebar navigation on wide screens');
      await a.pause(2500);
      await a.scroll(500);
      await a.scroll(-500);
      await a.caption('Tutors in a multi-column grid');
      await a.tap('quick-find', 2500);
      await a.tap('tutor-card-priya-sharma', 2500);
      await a.toHome();
      await a.caption('Bookings, Chat and Profile from the sidebar');
      await a.tap('tab-bookings', 2000);
      await a.tap('tab-chat', 2000);
      await a.tap('tab-profile', 2500);
    },
  },
];

async function record(browser, scene, index) {
  const viewport = scene.viewport ?? PHONE;
  const scale = viewport === PHONE ? 2 : 1;
  const size = { width: viewport.width * scale, height: viewport.height * scale };
  const context = await browser.newContext({ viewport, deviceScaleFactor: scale, hasTouch: viewport === PHONE, recordVideo: { dir: work, size } });
  await context.addInitScript(overlays);
  if (scene.init) await context.addInitScript(scene.init);
  const t0 = Date.now();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const a = actions(page, viewport);

  await scene.setup(a);
  await page.evaluate(() => document.fonts.ready);
  await a.caption('');
  await page.evaluate(([k, t, s]) => window.__tnTitle(k, t, s), [`TutorNest demo · ${index + 1} of ${SCENES.length}`, scene.title, scene.sub]);
  const titleAt = (Date.now() - t0) / 1000;
  await a.pause(2600);
  await page.evaluate(() => {
    const el = document.getElementById('tn-title');
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 500);
  });
  await a.pause(600);
  await scene.run(a);
  await a.caption('');
  await a.pause(800);

  const video = page.video();
  await context.close();
  const raw = await video.path();
  const out = join(outDir, `${scene.file}.mp4`);
  if (!hasFfmpeg) {
    copyFileSync(raw, out.replace(/\.mp4$/, '.webm'));
    console.log(`recorded ${scene.file} (raw .webm, setup not trimmed)`);
    return out;
  }
  // The recording squeezes the blank page-load time, so wall-clock offsets drift: find the title card instead.
  const start = titleCardStart(raw) ?? titleAt;
  const r = spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-ss', start.toFixed(2), '-i', raw, '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', '-r', '25', '-movflags', '+faststart', out]);
  if (r.status !== 0) throw new Error(`ffmpeg failed for ${scene.file}: ${r.stderr}`);
  console.log(`recorded ${scene.file}${errors.length ? ` — page errors: ${errors.join(' | ')}` : ''}`);
  return out;
}

/** Seconds into the raw video of the first frame whose corners match the title card gradient. */
function titleCardStart(raw) {
  const fps = 25, w = 4, h = 8;
  const r = spawnSync(FFMPEG, ['-loglevel', 'error', '-i', raw, '-vf', `fps=${fps},scale=${w}:${h}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 28 });
  const px = (frame, x, y) => frame.subarray((y * w + x) * 3, (y * w + x) * 3 + 3);
  const near = (p, [r0, g0, b0]) => Math.abs(p[0] - r0) < 45 && Math.abs(p[1] - g0) < 45 && Math.abs(p[2] - b0) < 45;
  for (let i = 0; (i + 1) * w * h * 3 <= r.stdout.length; i++) {
    const frame = r.stdout.subarray(i * w * h * 3, (i + 1) * w * h * 3);
    if (near(px(frame, 0, 0), [124, 58, 237]) && near(px(frame, w - 1, h - 1), [76, 29, 149])) return i / fps + 0.08;
  }
  return null;
}

const only = process.argv.slice(2);
const scenes = SCENES.filter((s) => !only.length || only.some((p) => s.file.startsWith(p)));
const browser = await launchBrowser();
const failed = [];
for (const scene of scenes) {
  try {
    await record(browser, scene, SCENES.indexOf(scene));
  } catch (err) {
    failed.push(scene.file);
    console.error(`FAILED ${scene.file}: ${err.message.split('\n')[0]}`);
  }
}
await browser.close();
server?.close();

// One combined video of the phone demos, in order.
if (hasFfmpeg && !only.length && !failed.length) {
  const list = join(work, 'list.txt');
  writeFileSync(list, SCENES.filter((s) => !s.viewport).map((s) => `file '${join(outDir, `${s.file}.mp4`).replace(/\\/g, '/')}'`).join('\n'));
  const r = spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', join(outDir, '00-full-demo.mp4')]);
  console.log(r.status === 0 ? 'recorded 00-full-demo' : `ffmpeg concat failed: ${r.stderr}`);
}
console.log(failed.length ? `Failed: ${failed.join(', ')}` : `Videos saved to ${outDir}`);
if (failed.length) process.exitCode = 1;
