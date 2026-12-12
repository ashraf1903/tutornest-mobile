import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchIntro, lookupTopic, SourceUnavailableError, sentences, type WikiSummary } from '@/features/learn/wikipedia';
import { classify, extractName, opener, shortSpeech } from './brain';
import { createRecognizer, isRecognitionSupported, type Recognizer } from './recognition';
import { isVoiceSupported, speak, stopSpeaking } from './voice';

export interface SourceLink {
  title: string;
  url: string;
  label: string;
}

export interface ChatLine {
  id: string;
  from: 'tutor' | 'learner';
  text: string;
  sources?: SourceLink[];
  tone?: 'error';
}

export type TutorStatus = 'idle' | 'speaking' | 'listening' | 'thinking';

interface Memory {
  learnerName: string | null;
  stage: 'awaiting-name' | 'chatting';
  topic: WikiSummary | null;
  /** Sentences of the current article already explained. */
  told: number;
  turn: number;
}

let lineId = 0;
const nextId = () => `line-${++lineId}`;

const sourceOf = (s: WikiSummary): SourceLink => ({
  title: s.title,
  url: s.url,
  label: `${s.lang === 'simple' ? 'Simple English Wikipedia' : 'Wikipedia'} · ${s.title}`,
});

/**
 * Tutor demo: the tutor introduces themself, asks the learner’s name, remembers it,
 * and answers lesson questions from Wikipedia. The microphone is never open while the tutor
 * is speaking, so the tutor does not hear its own voice.
 */
export function useTutorConversation(tutorFirstName: string, subject: string) {
  const [lines, setLines] = useState<ChatLine[]>([]);
  const [status, setStatus] = useState<TutorStatus>('idle');
  const [interim, setInterim] = useState('');
  const [started, setStarted] = useState(false);
  const [voiceBlocked, setVoiceBlocked] = useState(false);
  const [micState, setMicState] = useState<'ready' | 'denied' | 'unsupported' | 'no-speech' | 'network'>(isRecognitionSupported() ? 'ready' : 'unsupported');
  const [autoListen, setAutoListen] = useState(true);
  const voiceSupported = isVoiceSupported();

  const memory = useRef<Memory>({ learnerName: null, stage: 'awaiting-name', topic: null, told: 0, turn: 0 });
  const recognizer = useRef<Recognizer | null>(null);
  const handleRef = useRef<(text: string) => Promise<void>>(async () => undefined);
  const cancelSpeech = useRef<(() => void) | null>(null);
  const listenTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const voicePaused = useRef(false);
  const lastSpoken = useRef<string>('');
  const alive = useRef(true);
  const [learnerName, setLearnerName] = useState<string | null>(null);
  const micStateRef = useRef(micState);
  const autoListenRef = useRef(autoListen);
  useEffect(() => {
    micStateRef.current = micState;
    autoListenRef.current = autoListen;
  }, [micState, autoListen]);

  useEffect(() => {
    alive.current = true;
    recognizer.current = createRecognizer();
    return () => {
      alive.current = false;
      clearTimeout(listenTimer.current);
      cancelSpeech.current?.();
      recognizer.current?.stop();
      stopSpeaking();
    };
  }, []);

  const listen = useCallback(() => {
    const rec = recognizer.current;
    if (!rec || micStateRef.current === 'denied' || micStateRef.current === 'unsupported') return;
    clearTimeout(listenTimer.current);
    voicePaused.current = false;
    cancelSpeech.current?.(); // barge-in: stop talking before opening the mic
    setInterim('');
    setStatus('listening');
    rec.start({
      onInterim: (t) => alive.current && setInterim(t),
      onFinal: (t) => {
        if (!alive.current) return;
        setInterim('');
        if (t) void handleRef.current(t);
        else setStatus('idle');
      },
      onError: (e) => {
        if (!alive.current) return;
        setInterim('');
        setStatus('idle');
        if (e === 'not-allowed') setMicState('denied');
        else if (e === 'no-speech') setMicState('no-speech');
        else if (e === 'network') setMicState('network');
      },
      onEnd: () => alive.current && setStatus((s) => (s === 'listening' ? 'idle' : s)),
    });
  }, []);

  const queueListening = useCallback(() => {
    clearTimeout(listenTimer.current);
    listenTimer.current = setTimeout(() => {
      if (alive.current && !voicePaused.current && autoListenRef.current) listen();
    }, 350);
  }, [listen]);

  const say = useCallback(
    (text: string, extra?: Partial<ChatLine>) => {
      setLines((l) => [...l, { id: nextId(), from: 'tutor', text, ...extra }]);
      lastSpoken.current = text;
      clearTimeout(listenTimer.current);
      recognizer.current?.stop();
      if (!voiceSupported || voicePaused.current) {
        setStatus('idle');
        return;
      }
      setStatus('speaking');
      cancelSpeech.current?.();
      cancelSpeech.current = speak(text, {
        onDone: () => {
          if (!alive.current) return;
          cancelSpeech.current = null;
          setStatus('idle');
          queueListening();
        },
        onBlocked: () => {
          if (!alive.current) return;
          cancelSpeech.current = null;
          setVoiceBlocked(true);
          setStatus('idle');
        },
      });
    },
    [queueListening, voiceSupported],
  );

  const answerTopic = useCallback(
    async (topic: string) => {
      const m = memory.current;
      setStatus('thinking');
      try {
        const summary = await lookupTopic(topic);
        m.topic = summary;
        const all = sentences(summary.extract);
        const body = shortSpeech(all, 2, 55);
        m.told = body ? sentences(body).length : 0;
        m.turn += 1;
        say(`${opener(m.learnerName, m.turn)} ${body} Would you like an example, or shall I tell you more?`, { sources: [sourceOf(summary)] });
      } catch (err) {
        const msg = err instanceof SourceUnavailableError ? err.message : 'Something went wrong while looking that up.';
        const notFound = err instanceof SourceUnavailableError && err.reason === 'not-found';
        say(
          notFound
            ? `Hmm, ${m.learnerName ?? 'friend'}, ${msg} Could you ask it another way?`
            : `Sorry ${m.learnerName ?? ''}, I can’t check my source right now. ${msg} I won’t guess, so let’s try again in a moment.`.replace(/\s+/g, ' '),
          { tone: 'error' },
        );
      }
    },
    [say],
  );

  const followUp = useCallback(
    async (kind: 'more' | 'example' | 'simpler') => {
      const m = memory.current;
      const topic = m.topic!;
      const name = m.learnerName ? `, ${m.learnerName}` : '';
      setStatus('thinking');
      try {
        const intro = sentences(await fetchIntro(topic.title, topic.lang));
        if (kind === 'more') {
          const rest = intro.slice(m.told);
          if (rest.length === 0) {
            say(`That’s the main idea from the article about ${topic.title}${name}. You can open the source link to read the whole page. What else would you like to learn?`, { sources: [sourceOf(topic)] });
            return;
          }
          const body = shortSpeech(rest, 2, 60);
          m.told += sentences(body).length;
          say(`Sure${name}. ${body} Shall I keep going?`, { sources: [sourceOf(topic)] });
        } else if (kind === 'example') {
          const ex = intro.find((s) => /\b(for example|for instance|such as|e\.g\.|like a|like the)\b/i.test(s));
          say(
            ex
              ? `Here’s an example from the article${name}: ${ex}`
              : `The article doesn’t give a clear example of ${topic.title}${name}, and I don’t want to make one up. Would you like me to tell you more instead?`,
            { sources: [sourceOf(topic)] },
          );
        } else {
          let simple = topic;
          if (topic.lang === 'en') {
            try {
              simple = await lookupTopic(topic.title);
            } catch {
              simple = topic;
            }
          }
          const first = sentences(simple.extract)[0] ?? simple.extract;
          say(`Let me say it more simply${name}. ${first} In short, it’s about ${simple.description ?? simple.title.toLowerCase()}. Does that make sense?`, { sources: [sourceOf(simple)] });
        }
      } catch (err) {
        const msg = err instanceof SourceUnavailableError ? err.message : 'Something went wrong.';
        say(`Sorry${name}, I couldn’t load more from my source. ${msg}`, { tone: 'error' });
      }
    },
    [say],
  );

  const handle = useCallback(
    async (utterance: string) => {
      const text = utterance.trim();
      if (!text) return;
      setLines((l) => [...l, { id: nextId(), from: 'learner', text }]);
      setMicState((s) => (s === 'no-speech' || s === 'network' ? 'ready' : s));
      const m = memory.current;

      if (m.stage === 'awaiting-name') {
        const name = extractName(text);
        if (!name) {
          say('Sorry, I didn’t quite catch your name. What should I call you?');
          return;
        }
        m.learnerName = name;
        m.stage = 'chatting';
        setLearnerName(name);
        say(`Nice to meet you, ${name}. What would you like to learn today? You can ask me about your ${subject} class.`);
        return;
      }

      const intent = classify(text, m.topic !== null);
      const name = m.learnerName;
      switch (intent.kind) {
        case 'bye':
          say(`Great work today, ${name}! See you in our next class.`);
          return;
        case 'thanks':
          say(`You’re welcome, ${name}! What would you like to learn next?`);
          return;
        case 'greeting':
          say(`Hello again, ${name}! What would you like to learn?`);
          return;
        case 'help':
          say(`I can explain topics from Maths, Science, English, Tamil, Social Studies and Computer Science, ${name}. Ask me something like “What is a fraction?” or “How does photosynthesis work?”.`);
          return;
        case 'recall-name':
          say(`You’re ${name}, of course! What shall we learn next?`);
          return;
        case 'rename':
          m.learnerName = intent.name;
          setLearnerName(intent.name);
          say(`Okay, I’ll call you ${intent.name}. What would you like to learn?`);
          return;
        case 'more':
        case 'example':
        case 'simpler':
          if (!m.topic) {
            say(`Which topic would you like to learn about, ${name}?`);
            return;
          }
          await followUp(intent.kind);
          return;
        case 'topic':
          await answerTopic(intent.topic);
          return;
        default:
          say(`Could you say that another way, ${name}? Try a question like “What is gravity?”.`);
      }
    },
    [say, followUp, answerTopic, subject],
  );

  useEffect(() => {
    handleRef.current = handle;
  }, [handle]);

  /** Must be called from a tap/click so browsers allow audio. */
  const start = useCallback(() => {
    if (started) return;
    voicePaused.current = false;
    setStarted(true);
    setVoiceBlocked(false);
    say(`Hi, I’m ${tutorFirstName}, your tutor. What should I call you?`);
  }, [started, say, tutorFirstName]);

  /** Retry audio after the browser blocked it (called from a tap). */
  const enableSound = useCallback(() => {
    voicePaused.current = false;
    setVoiceBlocked(false);
    if (lastSpoken.current) {
      setStatus('speaking');
      cancelSpeech.current = speak(lastSpoken.current, {
        onDone: () => {
          if (!alive.current) return;
          setStatus('idle');
          queueListening();
        },
        onBlocked: () => alive.current && (setVoiceBlocked(true), setStatus('idle')),
      });
    }
  }, [queueListening]);

  const send = useCallback(
    (text: string) => {
      clearTimeout(listenTimer.current);
      voicePaused.current = false;
      recognizer.current?.stop();
      cancelSpeech.current?.();
      void handle(text);
    },
    [handle],
  );

  const stopAll = useCallback(() => {
    voicePaused.current = true;
    clearTimeout(listenTimer.current);
    cancelSpeech.current?.();
    recognizer.current?.stop();
    stopSpeaking();
    setInterim('');
    setStatus('idle');
  }, []);

  return {
    lines,
    status,
    interim,
    started,
    voiceSupported,
    voiceBlocked,
    micState,
    autoListen,
    setAutoListen,
    learnerName,
    start,
    listen,
    send,
    enableSound,
    stopAll,
  };
}
