import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

export interface SpeakCallbacks {
  onStart?: () => void;
  onDone: () => void;
  onBlocked: () => void;
}

/** True when this device/browser can speak aloud. */
export function isVoiceSupported(): boolean {
  if (Platform.OS !== 'web') return true;
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/**
 * Speaks text with the device voice. Resolves turn-taking even if the platform never
 * fires an end event (some browsers have no voices installed): a timer based on length.
 */
export function speak(text: string, cb: SpeakCallbacks): () => void {
  let finished = false;
  let started = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(guard);
    clearTimeout(startCheck);
    cb.onDone();
  };
  const words = text.split(/\s+/).length;
  const guard = setTimeout(finish, words * 450 + 4000);
  // Browsers that block audio without a user gesture never start speaking.
  const startCheck = setTimeout(() => {
    if (!started && !finished && Platform.OS === 'web') {
      const synth = (window as unknown as { speechSynthesis?: { speaking: boolean; pending: boolean } }).speechSynthesis;
      if (synth && !synth.speaking && !synth.pending) {
        finished = true;
        clearTimeout(guard);
        cb.onBlocked();
      }
    }
  }, 2500);
  Speech.speak(text, {
    language: 'en-IN',
    rate: Platform.OS === 'web' ? 0.98 : 0.95,
    pitch: 1.05,
    onStart: () => {
      started = true;
      cb.onStart?.();
    },
    onDone: finish,
    onStopped: finish,
    onError: () => {
      finished = true;
      clearTimeout(guard);
      clearTimeout(startCheck);
      cb.onBlocked();
    },
  });
  return () => {
    finished = true;
    clearTimeout(guard);
    clearTimeout(startCheck);
    Speech.stop().catch(() => undefined);
  };
}

export function stopSpeaking() {
  Speech.stop().catch(() => undefined);
}
