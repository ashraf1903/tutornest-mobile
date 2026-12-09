import type { Page, Route } from '@playwright/test';

/** Wikipedia fixtures in the real REST / Action API response shapes (text paraphrased for tests). */
const ARTICLES: Record<string, { title: string; description: string; extract: string; intro: string }> = {
  Fraction: {
    title: 'Fraction',
    description: 'number that is part of a whole',
    extract: 'A fraction is a number that shows part of a whole. It is written with a top number, the numerator, and a bottom number, the denominator. The denominator tells how many equal parts the whole is split into.',
    intro:
      'A fraction is a number that shows part of a whole. It is written with a top number, the numerator, and a bottom number, the denominator. The denominator tells how many equal parts the whole is split into. The numerator tells how many of those parts are counted. For example, if a pizza is cut into four equal slices and you eat one, you ate one quarter of the pizza. Fractions can be added when they have the same denominator.',
  },
  Mathematics: {
    title: 'Mathematics',
    description: 'study of numbers, shapes and patterns',
    extract: 'Mathematics is the study of numbers, shapes and patterns. People use mathematics to count, measure and solve problems. It is used in science, engineering and everyday life.',
    intro: 'Mathematics is the study of numbers, shapes and patterns. People use mathematics to count, measure and solve problems.',
  },
  Photosynthesis: {
    title: 'Photosynthesis',
    description: 'process plants use to make food',
    extract: 'Photosynthesis is the process plants use to make food from sunlight. Plants take in water and carbon dioxide and give out oxygen.',
    intro: 'Photosynthesis is the process plants use to make food from sunlight. Plants take in water and carbon dioxide and give out oxygen. It happens mostly in the leaves.',
  },
};

const findArticle = (q: string) => {
  const s = q.toLowerCase();
  if (s.includes('fraction')) return ARTICLES.Fraction;
  if (s.includes('photosynthesis')) return ARTICLES.Photosynthesis;
  if (s.includes('mathematic')) return ARTICLES.Mathematics;
  return null;
};

export async function mockWikipedia(page: Page, mode: 'ok' | 'down' | 'rate-limited' = 'ok') {
  const calls: string[] = [];
  await page.route(/https:\/\/(simple|en)\.wikipedia\.org\/.*/, async (route: Route) => {
    const url = new URL(route.request().url());
    calls.push(url.href);
    if (mode === 'down') return route.abort('internetdisconnected');
    if (mode === 'rate-limited') return route.fulfill({ status: 429, body: 'Too many requests' });
    const lang = url.hostname.startsWith('simple') ? 'simple' : 'en';
    const json = (body: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
    if (url.pathname.endsWith('/search/page')) {
      const a = findArticle(url.searchParams.get('q') ?? '');
      return json({ pages: a && lang === 'simple' ? [{ title: a.title, key: a.title, excerpt: a.extract.slice(0, 60), description: a.description }] : [] });
    }
    if (url.pathname.includes('/page/summary/')) {
      const a = findArticle(decodeURIComponent(url.pathname.split('/').pop()!));
      if (!a) return json({ title: 'Not found' }, 404);
      return json({ type: 'standard', title: a.title, extract: a.extract, description: a.description, content_urls: { desktop: { page: `https://${lang}.wikipedia.org/wiki/${a.title}` } } });
    }
    if (url.pathname.endsWith('/w/api.php')) {
      const a = findArticle(url.searchParams.get('titles') ?? '');
      return json({ query: { pages: a ? { '1': { title: a.title, extract: a.intro } } : { '-1': { title: 'x', missing: '' } } } });
    }
    return json({}, 404);
  });
  return calls;
}

/**
 * Fake speaker + microphone. Records every spoken utterance, simulates speech duration, and
 * counts any time the microphone was opened while the tutor was still speaking (echo risk).
 */
export async function installSpeechFakes(page: Page, opts: { micDenied?: boolean; noRecognition?: boolean; blockVoice?: boolean } = {}) {
  await page.addInitScript((o) => {
    const w = window as unknown as Record<string, unknown>;
    const state = { spoken: [] as string[], speaking: false, echo: 0, recStarts: 0, queue: [] as string[], blockVoice: !!o.blockVoice };
    w.__speech = state;
    w.__say = (t: string) => state.queue.push(t);
    const synth = {
      speaking: false,
      pending: false,
      paused: false,
      speak(u: SpeechSynthesisUtterance) {
        if (state.blockVoice) return; // like a browser blocking audio without a gesture
        state.spoken.push(u.text);
        state.speaking = true;
        synth.speaking = true;
        setTimeout(() => u.onstart?.(new Event('start') as SpeechSynthesisEvent), 20);
        setTimeout(() => {
          if (!state.speaking) return;
          state.speaking = false;
          synth.speaking = false;
          u.onend?.(new Event('end') as SpeechSynthesisEvent);
        }, 400);
      },
      cancel() {
        state.speaking = false;
        synth.speaking = false;
      },
      pause() {},
      resume() {},
      getVoices: () => [],
      onvoiceschanged: null,
      addEventListener() {},
      removeEventListener() {},
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    if (o.noRecognition) {
      Object.defineProperty(window, 'webkitSpeechRecognition', { value: undefined, configurable: true });
      Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true });
      return;
    }
    class FakeRecognition {
      lang = 'en';
      interimResults = false;
      continuous = false;
      maxAlternatives = 1;
      onresult: ((e: unknown) => void) | null = null;
      onerror: ((e: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      private timer: ReturnType<typeof setInterval> | null = null;
      start() {
        state.recStarts++;
        if (state.speaking) state.echo++;
        if (o.micDenied) {
          setTimeout(() => {
            this.onerror?.({ error: 'not-allowed' });
            this.onend?.();
          }, 30);
          return;
        }
        this.timer = setInterval(() => {
          const t = state.queue.shift();
          if (t === undefined) return;
          clearInterval(this.timer!);
          this.onresult?.({ resultIndex: 0, results: [Object.assign([{ transcript: t }], { isFinal: true })] });
          this.onend?.();
        }, 80);
      }
      stop() {
        this.abort();
      }
      abort() {
        if (this.timer) clearInterval(this.timer);
      }
    }
    Object.defineProperty(window, 'webkitSpeechRecognition', { value: FakeRecognition, configurable: true });
    Object.defineProperty(window, 'SpeechRecognition', { value: FakeRecognition, configurable: true });
  }, opts);
}

export const spoken = (page: Page) => page.evaluate(() => (window as unknown as { __speech: { spoken: string[] } }).__speech.spoken);
export const echoCount = (page: Page) => page.evaluate(() => (window as unknown as { __speech: { echo: number } }).__speech.echo);
export const speakAloud = (page: Page, text: string) => page.evaluate((t) => (window as unknown as { __say: (t: string) => void }).__say(t), text);
