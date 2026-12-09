/** Browser speech recognition via the Web Speech API (Chrome, Edge). */
export type RecognitionError = 'not-allowed' | 'no-speech' | 'network' | 'unavailable' | 'aborted' | 'other';

export interface RecognitionHandlers {
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (error: RecognitionError) => void;
  onEnd: () => void;
}

export interface Recognizer {
  start: (h: RecognitionHandlers) => void;
  stop: () => void;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type Ctor = new () => SpeechRecognitionLike;

function getCtor(): Ctor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isRecognitionSupported(): boolean {
  return getCtor() !== null;
}

export function createRecognizer(): Recognizer | null {
  const C = getCtor();
  if (!C) return null;
  let current: SpeechRecognitionLike | null = null;
  return {
    start(h) {
      current?.abort();
      const rec = new C();
      current = rec;
      rec.lang = 'en-IN';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;
      let finalSent = false;
      rec.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) {
            finalSent = true;
            h.onFinal(r[0].transcript.trim());
          } else interim += r[0].transcript;
        }
        if (interim) h.onInterim(interim.trim());
      };
      rec.onerror = (e) => {
        const map: Record<string, RecognitionError> = { 'not-allowed': 'not-allowed', 'service-not-allowed': 'not-allowed', 'no-speech': 'no-speech', network: 'network', aborted: 'aborted', 'audio-capture': 'not-allowed' };
        h.onError(map[e.error] ?? 'other');
      };
      rec.onend = () => {
        if (current === rec) current = null;
        if (!finalSent) h.onEnd();
      };
      try {
        rec.start();
      } catch {
        h.onError('other');
      }
    },
    stop() {
      current?.abort();
      current = null;
    },
  };
}
