import { Platform } from 'react-native';

/**
 * Public, key-free knowledge source: Wikipedia (text licensed CC BY-SA 4.0).
 * Simple English Wikipedia is tried first because it is written in easy language;
 * English Wikipedia is the fallback.
 */
export type WikiLang = 'simple' | 'en';

export interface WikiSummary {
  title: string;
  extract: string;
  description: string | null;
  url: string;
  lang: WikiLang;
  thumbnail: string | null;
}

export interface WikiSearchHit {
  title: string;
  key: string;
  excerpt: string;
  description: string | null;
  lang: WikiLang;
}

export class SourceUnavailableError extends Error {
  constructor(public reason: 'offline' | 'rate-limited' | 'server' | 'not-found', message: string) {
    super(message);
  }
}

const TIMEOUT_MS = 9000;
const cache = new Map<string, unknown>();

// Browsers forbid setting User-Agent; native clients identify themselves as Wikimedia asks.
const HEADERS: Record<string, string> = Platform.OS === 'web' ? {} : { 'User-Agent': 'TutorNestDemo/1.0 (educational demo app)', 'Api-User-Agent': 'TutorNestDemo/1.0' };

async function getJson<T>(url: string): Promise<T> {
  if (cache.has(url)) return cache.get(url) as T;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(url, { headers: HEADERS, signal: controller.signal });
  } catch {
    throw new SourceUnavailableError('offline', 'I couldn’t reach Wikipedia. Please check the internet connection and try again.');
  } finally {
    clearTimeout(timer);
  }
  if (res.status === 404) throw new SourceUnavailableError('not-found', 'No article was found for that topic.');
  if (res.status === 429) throw new SourceUnavailableError('rate-limited', 'Wikipedia is receiving too many requests from this network right now. Please try again in a minute.');
  if (!res.ok) throw new SourceUnavailableError('server', `Wikipedia returned an error (${res.status}). Please try again.`);
  const data = (await res.json()) as T;
  cache.set(url, data);
  return data;
}

const host = (lang: WikiLang) => `https://${lang}.wikipedia.org`;
export const articleUrl = (lang: WikiLang, title: string) => `${host(lang)}/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;

interface RawSummary {
  type?: string;
  title: string;
  extract?: string;
  description?: string;
  thumbnail?: { source: string };
  content_urls?: { desktop?: { page?: string } };
}

export async function fetchSummary(title: string, lang: WikiLang): Promise<WikiSummary> {
  const raw = await getJson<RawSummary>(`${host(lang)}/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`);
  if (!raw.extract || raw.type === 'disambiguation') throw new SourceUnavailableError('not-found', 'That topic has several meanings. Try a more specific question.');
  return {
    title: raw.title,
    extract: raw.extract,
    description: raw.description ?? null,
    url: raw.content_urls?.desktop?.page ?? articleUrl(lang, raw.title),
    lang,
    thumbnail: raw.thumbnail?.source ?? null,
  };
}

interface RawSearch {
  pages: { title: string; key: string; excerpt?: string; description?: string | null }[];
}

const stripTags = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, '’');

export async function searchArticles(query: string, lang: WikiLang, limit = 5): Promise<WikiSearchHit[]> {
  const q = query.trim();
  if (!q) return [];
  const raw = await getJson<RawSearch>(`${host(lang)}/w/rest.php/v1/search/page?q=${encodeURIComponent(q)}&limit=${limit}`);
  return (raw.pages ?? []).map((p) => ({ title: p.title, key: p.key, excerpt: stripTags(p.excerpt ?? ''), description: p.description ?? null, lang }));
}

interface RawExtract {
  query?: { pages?: Record<string, { title: string; extract?: string; missing?: string }> };
}

/** Plain-text opening of an article (more detail than the summary) for follow-up questions. */
export async function fetchIntro(title: string, lang: WikiLang): Promise<string> {
  const raw = await getJson<RawExtract>(`${host(lang)}/w/api.php?action=query&prop=extracts&explaintext=1&exintro=1&redirects=1&format=json&origin=*&titles=${encodeURIComponent(title)}`);
  const page = Object.values(raw.query?.pages ?? {})[0];
  if (!page || page.missing !== undefined || !page.extract) throw new SourceUnavailableError('not-found', 'No more detail was found for that topic.');
  return page.extract;
}

/** Finds the best article for a learner's topic: Simple English first, then English. */
export async function lookupTopic(topic: string): Promise<WikiSummary> {
  let lastError: unknown = null;
  for (const lang of ['simple', 'en'] as WikiLang[]) {
    try {
      const hits = await searchArticles(topic, lang, 3);
      if (hits.length === 0) continue;
      return await fetchSummary(hits[0].key, lang);
    } catch (err) {
      lastError = err;
      if (err instanceof SourceUnavailableError && err.reason !== 'not-found') throw err;
    }
  }
  if (lastError instanceof SourceUnavailableError) throw lastError;
  throw new SourceUnavailableError('not-found', `I couldn’t find a Wikipedia article about “${topic}”.`);
}

/** Splits text into sentences, dropping bracketed asides (pronunciations, dates) for easier reading. */
export function sentences(text: string): string[] {
  const cleaned = text.replace(/\s*\([^()]*\)/g, '').replace(/\s*\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();
  return cleaned.match(/[^.!?]+[.!?]+(?=\s|$)/g)?.map((s) => s.trim()).filter((s) => s.length > 2) ?? (cleaned ? [cleaned] : []);
}

export function _clearWikiCache() {
  cache.clear();
}

/** Loads a known article title, preferring Simple English Wikipedia. */
export async function loadArticle(title: string): Promise<WikiSummary> {
  try {
    return await fetchSummary(title, 'simple');
  } catch (err) {
    if (err instanceof SourceUnavailableError && err.reason !== 'not-found') throw err;
    return fetchSummary(title, 'en');
  }
}

/** Searches Simple English first, then English Wikipedia. Returns [] when nothing matches. */
export async function searchBoth(query: string, limit = 6): Promise<WikiSearchHit[]> {
  const simple = await searchArticles(query, 'simple', limit);
  if (simple.length > 0) return simple;
  return searchArticles(query, 'en', limit);
}
