/**
 * Native (Expo Go): there is no speech-recognition module in Expo Go, so we report
 * "unavailable" and the learner types — Android keyboards offer a mic key for dictation.
 */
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

export function isRecognitionSupported(): boolean {
  return false;
}

export function createRecognizer(): Recognizer | null {
  return null;
}
