import { expect, test, type Page } from '@playwright/test';
import { echoCount, installSpeechFakes, mockWikipedia, speakAloud, spoken } from './fakes';
import { freshStart, tid } from './helpers';

async function getStartedToClassroom(page: Page) {
  await freshStart(page);
  await tid(page, 'get-started').click();
  await expect(tid(page, 'role-parent')).toBeVisible();
  await tid(page, 'role-parent').click();
  await tid(page, 'continue-role').click();
  await tid(page, 'save-profile').click();
  await expect(tid(page, 'greeting')).toBeVisible();
  await tid(page, 'tab-bookings').click();
  await tid(page, 'join-bk-seed-upcoming').click();
  await expect(tid(page, 'tutor-panel')).toBeVisible();
}

const lastTutorLine = (page: Page) => page.getByTestId('tutor-line').filter({ visible: true }).last();

test('full journey: Get Started → live demo → name exchange → lesson question → follow-ups', async ({ page }) => {
  await installSpeechFakes(page);
  await mockWikipedia(page);
  await getStartedToClassroom(page);

  // Lesson video: starts muted (autoplay rules), sound button unmutes it.
  await expect(tid(page, 'video-sound')).toContainText('Tap for sound');
  await tid(page, 'video-sound').click();
  await expect(tid(page, 'video-sound')).toContainText('Sound on');
  await expect.poll(() => page.evaluate(() => { const v = document.querySelector('video')!; return { muted: v.muted, paused: v.paused, hasAudio: v.duration > 0 }; })).toEqual({ muted: false, paused: false, hasAudio: true });

  // Tutor introduces themself after the click and the video pauses so voices don't overlap.
  await tid(page, 'start-tutor').click();
  await expect(lastTutorLine(page)).toHaveText('Hi, I’m Priya, your tutor. What should I call you?');
  await expect.poll(() => spoken(page)).toContain('Hi, I’m Priya, your tutor. What should I call you?');
  await expect.poll(() => page.evaluate(() => document.querySelector('video')!.paused)).toBe(true);

  // Learner answers by voice once the tutor finishes speaking (hands-free).
  await expect(tid(page, 'tutor-status')).toHaveText('Listening… speak now');
  await speakAloud(page, 'I’m Arun');
  await expect(lastTutorLine(page)).toContainText('Nice to meet you, Arun. What would you like to learn today?');

  // Lesson question answered from (mocked) Wikipedia with a clickable source.
  await expect(tid(page, 'tutor-status')).toHaveText('Listening… speak now');
  await speakAloud(page, 'What is a fraction?');
  await expect(lastTutorLine(page)).toContainText('A fraction is a number that shows part of a whole.');
  await expect(lastTutorLine(page)).toContainText('Arun');
  const link = page.getByTestId('source-link').filter({ visible: true }).last();
  await expect(link).toContainText('Simple English Wikipedia · Fraction');
  await expect(link.locator('a, [href]').first()).toHaveAttribute('href', 'https://simple.wikipedia.org/wiki/Fraction');

  // Follow-ups keep the topic and the name without restarting.
  await expect(tid(page, 'tutor-status')).toHaveText('Listening… speak now');
  await speakAloud(page, 'Tell me more');
  await expect(lastTutorLine(page)).toContainText('The numerator tells how many of those parts are counted.');
  await expect(lastTutorLine(page)).toContainText('Sure, Arun.');
  await expect(tid(page, 'tutor-status')).toHaveText('Listening… speak now');
  await speakAloud(page, 'Can you give an example?');
  await expect(lastTutorLine(page)).toContainText('For example, if a pizza is cut into four equal slices');
  await expect(tid(page, 'tutor-status')).toHaveText('Listening… speak now');
  await speakAloud(page, 'What is my name?');
  await expect(lastTutorLine(page)).toContainText('You’re Arun');

  // Every tutor reply was spoken, and the mic never opened while the tutor was talking.
  expect((await spoken(page)).length).toBeGreaterThanOrEqual(6);
  expect(await echoCount(page)).toBe(0);
  const learner = await page.getByTestId('learner-line').filter({ visible: true }).allTextContents();
  expect(learner).toEqual(['I’m Arun', 'What is a fraction?', 'Tell me more', 'Can you give an example?', 'What is my name?']);
});

test('mic denied: learner types and the conversation continues', async ({ page }) => {
  await installSpeechFakes(page, { micDenied: true });
  await mockWikipedia(page);
  await getStartedToClassroom(page);
  await tid(page, 'start-tutor').click();
  await expect(tid(page, 'mic-denied')).toBeVisible();
  await expect(tid(page, 'tutor-mic')).toHaveCount(0);
  await tid(page, 'tutor-input').fill('my name is Arun');
  await tid(page, 'tutor-send').click();
  await expect(lastTutorLine(page)).toContainText('Nice to meet you, Arun.');
  await tid(page, 'tutor-input').fill('How does photosynthesis work?');
  await tid(page, 'tutor-input').press('Enter');
  await expect(lastTutorLine(page)).toContainText('Photosynthesis is the process plants use to make food from sunlight.');
  await expect(page.getByTestId('source-link').filter({ visible: true }).last()).toContainText('Photosynthesis');
});

test('no speech recognition in the browser: typing fallback is offered', async ({ page }) => {
  await installSpeechFakes(page, { noRecognition: true });
  await mockWikipedia(page);
  await getStartedToClassroom(page);
  await tid(page, 'start-tutor').click();
  await expect(tid(page, 'mic-unsupported')).toBeVisible();
  await tid(page, 'tutor-input').fill('Arun');
  await tid(page, 'tutor-send').click();
  await expect(lastTutorLine(page)).toContainText('Nice to meet you, Arun.');
});

test('browser blocks the voice: a clear Enable sound button replays it', async ({ page }) => {
  await installSpeechFakes(page, { blockVoice: true, micDenied: true });
  await mockWikipedia(page);
  await getStartedToClassroom(page);
  await tid(page, 'start-tutor').click();
  await expect(tid(page, 'sound-blocked')).toBeVisible({ timeout: 8000 });
  await page.evaluate(() => ((window as unknown as { __speech: { blockVoice: boolean } }).__speech.blockVoice = false));
  await tid(page, 'enable-sound').click();
  await expect.poll(() => spoken(page)).toContain('Hi, I’m Priya, your tutor. What should I call you?');
  await expect(tid(page, 'sound-blocked')).toHaveCount(0);
});

test('Wikipedia unavailable: tutor gives an honest error instead of guessing', async ({ page }) => {
  await installSpeechFakes(page, { micDenied: true });
  await mockWikipedia(page, 'down');
  await getStartedToClassroom(page);
  await tid(page, 'start-tutor').click();
  await tid(page, 'tutor-input').fill('I am Arun');
  await tid(page, 'tutor-send').click();
  await expect(lastTutorLine(page)).toContainText('Arun');
  await tid(page, 'tutor-input').fill('What is a fraction?');
  await tid(page, 'tutor-send').click();
  await expect(lastTutorLine(page)).toContainText('I can’t check my source right now');
  await expect(lastTutorLine(page)).toContainText('I won’t guess');
  await expect(page.getByTestId('source-link').filter({ visible: true })).toHaveCount(0);
});
