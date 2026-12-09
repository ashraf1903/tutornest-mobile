import AsyncStorage from '@react-native-async-storage/async-storage';
import { createSeedSnapshot, SNAPSHOT_VERSION } from '@/data/seed';
import type { Snapshot } from '@/data/types';

/** Single key holding every related local demo change, so writes are atomic. */
export const SNAPSHOT_KEY = 'tutornest:snapshot';

function isSnapshot(value: unknown): value is Snapshot {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<Snapshot>;
  return (
    v.version === SNAPSHOT_VERSION &&
    Array.isArray(v.tutors) &&
    Array.isArray(v.slots) &&
    Array.isArray(v.bookings) &&
    Array.isArray(v.threads) &&
    Array.isArray(v.messages) &&
    Array.isArray(v.reviews) &&
    typeof v.progress === 'object' &&
    typeof v.dashboard === 'object' &&
    Array.isArray(v.dashboard?.homework)
  );
}

/** Loads the stored snapshot, seeding (and saving) demo data on first run or after a version change. */
export async function loadSnapshot(): Promise<Snapshot> {
  const raw = await AsyncStorage.getItem(SNAPSHOT_KEY);
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (isSnapshot(parsed)) return parsed;
    } catch {
      // Corrupt JSON falls through to a fresh seed.
    }
  }
  const seeded = createSeedSnapshot();
  await saveSnapshot(seeded);
  return seeded;
}

export async function saveSnapshot(snapshot: Snapshot): Promise<void> {
  await AsyncStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot));
}

export async function clearSnapshot(): Promise<void> {
  await AsyncStorage.removeItem(SNAPSHOT_KEY);
}
