/** Rule-based tutor dialogue: name exchange, session memory and follow-up detection. */

export type Intent =
  | { kind: 'bye' }
  | { kind: 'thanks' }
  | { kind: 'greeting' }
  | { kind: 'help' }
  | { kind: 'recall-name' }
  | { kind: 'rename'; name: string }
  | { kind: 'more' }
  | { kind: 'example' }
  | { kind: 'simpler' }
  | { kind: 'topic'; topic: string }
  | { kind: 'unclear' };

const NOT_NAMES = new Set(['fine', 'good', 'ok', 'okay', 'yes', 'no', 'not', 'here', 'ready', 'great', 'sure', 'hello', 'hi', 'hey', 'well', 'learning', 'a', 'the', 'student', 'parent']);

const titleCase = (s: string) => s.toLowerCase().replace(/(^|[\s'-])([a-z])/g, (_, p: string, c: string) => p + c.toUpperCase());

/** Pulls a first name (optionally with surname) out of replies like “I’m Arun” or “call me Priya”. */
const normalize = (s: string) => s.replace(/[’‘`´]/g, "'");

export function extractName(utterance: string): string | null {
  const text = normalize(utterance).replace(/[.!?,]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) return null;
  const m = text.match(/\b(?:my name is|my name's|name is|call me|i am|i'm|im|this is|it's|its)\s+([a-z][a-z'-]*(?:\s+[a-z][a-z'-]*)?)/i);
  let candidate = m ? m[1] : null;
  if (!candidate) {
    const words = text.replace(/^(hi|hello|hey|vanakkam)\s+/i, '').split(' ');
    if (words.length <= 2 && !/\b(what|how|why|who|when|where|can|teach|learn|explain)\b/i.test(text)) candidate = words.join(' ');
  }
  if (!candidate) return null;
  const parts = candidate.split(' ').filter((w) => !NOT_NAMES.has(w.toLowerCase()));
  if (parts.length === 0 || parts[0].length < 2) return null;
  // Drop trailing filler like “Arun here”.
  return titleCase(parts.slice(0, 2).join(' ').replace(/\s+(here|now)$/i, ''));
}

const PRONOUN_TOPIC = /^(it|that|this|they|them|those|these|its)\b/i;

/** Turns “What is photosynthesis?” or “teach me about the solar system” into a search topic. */
export function topicFrom(utterance: string): string {
  let t = normalize(utterance).toLowerCase().replace(/[?!.]+$/g, '').trim();
  const leads = [
    /^(hi|hello|hey|ok|okay|so|um|uh|well)[,\s]+/,
    /^(can|could|would) you (please )?(tell me|explain|teach me)( about)?\s+/,
    /^(please )?(tell me|teach me|explain|describe|define)( about| more about)?\s+/,
    /^i (want|would like|wanna) to (learn|know|study)( about| more about)?\s+/,
    /^(i want to|let's|lets) (learn|study)( about)?\s+/,
    /^what (do you know|can you tell me) about\s+/,
    /^(what|who|where|when) (is|are|was|were)\s+/,
    /^(how|why) (do|does|did|is|are)\s+/,
    /^what does\s+/,
    /^meaning of\s+/,
  ];
  for (const re of leads) t = t.replace(re, '');
  t = t.replace(/\s+(work|works|happen|happens|mean|means|please|today)$/g, '').replace(/^(a|an|the)\s+/, '').trim();
  return t;
}

export function classify(utterance: string, hasTopic: boolean): Intent {
  const u = normalize(utterance).toLowerCase().trim();
  if (!u) return { kind: 'unclear' };
  if (/\b(bye|goodbye|see you|that's all|thats all)\b/.test(u)) return { kind: 'bye' };
  if (/\bwhat('?s| is) my name\b|\bdo you (remember|know) my name\b/.test(u)) return { kind: 'recall-name' };
  const rename = u.match(/\b(?:call me|my name is)\s+([a-z][a-z'-]*)/);
  if (rename) return { kind: 'rename', name: titleCase(rename[1]) };
  if (/^(thanks|thank you|thank u|ok thanks|great,? thanks)\b/.test(u) && u.split(' ').length <= 5) return { kind: 'thanks' };
  if (/^(hi|hello|hey|vanakkam|good (morning|afternoon|evening))\b[\s!.]*$/.test(u)) return { kind: 'greeting' };
  if (/\bwhat can you (teach|do|help)|\bhow can you help\b|^help\b/.test(u)) return { kind: 'help' };
  if (hasTopic) {
    if (/\b(example|for instance)\b/.test(u)) return { kind: 'example' };
    if (/\b(simpler|more simply|easier|easy words|don'?t understand|didn'?t understand|confus|too hard|again)\b/.test(u)) return { kind: 'simpler' };
    if (/^(tell me more|more|go on|continue|and\??|what else|explain more|keep going|then what)\b/.test(u) || /\b(tell me more|explain more|more about (it|that))\b/.test(u)) return { kind: 'more' };
  }
  const topic = topicFrom(u);
  if (hasTopic && (PRONOUN_TOPIC.test(topic) || topic === '')) return { kind: 'more' };
  if (topic.length < 2) return { kind: 'unclear' };
  return { kind: 'topic', topic };
}

/** First n sentences, keeping replies short enough to speak comfortably. */
export function shortSpeech(sentenceList: string[], n: number, maxWords = 70): string {
  const out: string[] = [];
  let words = 0;
  for (const s of sentenceList.slice(0, n)) {
    const w = s.split(' ').length;
    if (out.length > 0 && words + w > maxWords) break;
    out.push(s);
    words += w;
  }
  return out.join(' ');
}

const OPENERS = ['Good question, {name}!', 'Here’s the simple idea, {name}.', 'Nice one, {name}.', 'Let’s look at that together, {name}.'];

export function opener(name: string | null, turn: number): string {
  return OPENERS[turn % OPENERS.length].replace(', {name}', name ? `, ${name}` : '').replace('{name}', name ?? '');
}
