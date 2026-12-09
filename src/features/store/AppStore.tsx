import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createSeedSnapshot } from '@/data/seed';
import type { Profile, Snapshot } from '@/data/types';
import { bookSession, cancelBooking, completeBooking, newId, rescheduleBooking, type BookingRequest } from '@/features/bookings/rules';
import { sendMessage } from '@/features/chat/rules';
import { respondToRequest, toggleGoal, toggleHomework } from '@/features/dashboard/rules';
import { cleanupOldPhotos } from '@/features/profile/photo';
import { submitReview, type ReviewInput } from '@/features/reviews/rules';
import { loadSnapshot, saveSnapshot } from '@/storage/snapshot';

type Status = { kind: 'loading' } | { kind: 'ready' } | { kind: 'error'; message: string };

interface AppStore {
  status: Status;
  snapshot: Snapshot;
  retry: () => void;
  saveProfile: (profile: Profile) => Promise<void>;
  book: (req: BookingRequest, requestId: string) => Promise<string>;
  reschedule: (bookingId: string, slotId: string) => Promise<void>;
  cancel: (bookingId: string) => Promise<void>;
  complete: (bookingId: string) => Promise<void>;
  review: (input: Omit<ReviewInput, 'author'>) => Promise<void>;
  send: (threadId: string, text: string) => Promise<void>;
  resetDemo: () => Promise<void>;
  toggleHomework: (id: string) => Promise<void>;
  toggleGoal: (id: string) => Promise<void>;
  respondRequest: (id: string, accept: boolean) => Promise<void>;
}

const Ctx = createContext<AppStore | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [snapshot, setSnapshot] = useState<Snapshot>(() => createSeedSnapshot());
  const current = useRef<Snapshot>(snapshot);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const load = useCallback(() => {
    loadSnapshot()
      .then((loaded) => {
        current.current = loaded;
        setSnapshot(loaded);
        setStatus({ kind: 'ready' });
      })
      .catch((err: unknown) => {
        setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Local storage is unavailable.' });
      });
  }, []);

  useEffect(load, [load]);

  const retry = useCallback(() => {
    setStatus({ kind: 'loading' });
    load();
  }, [load]);

  /**
   * Serializes every update: compute next snapshot from the latest committed one, persist it,
   * then publish it. If the rule or the write fails, nothing changes and the error is rethrown.
   */
  const mutate = useCallback(<T,>(fn: (s: Snapshot) => { next: Snapshot; result: T }): Promise<T> => {
    const run = queue.current.then(async () => {
      const { next, result } = fn(current.current);
      if (next !== current.current) {
        try {
          await saveSnapshot(next);
        } catch {
          throw new Error('Could not save your change on this device. Please try again.');
        }
        current.current = next;
        setSnapshot(next);
      }
      return result;
    });
    queue.current = run.catch(() => undefined);
    return run;
  }, []);

  const api = useMemo<AppStore>(
    () => ({
      status,
      snapshot,
      retry,
      saveProfile: (profile) =>
        mutate((s) => ({ next: { ...s, profile }, result: undefined })).then(() => cleanupOldPhotos(profile.photoUri)),
      book: (req, requestId) => mutate((s) => ({ next: bookSession(s, req, requestId), result: requestId })),
      reschedule: (bookingId, slotId) => mutate((s) => ({ next: rescheduleBooking(s, bookingId, slotId), result: undefined })),
      cancel: (bookingId) => mutate((s) => ({ next: cancelBooking(s, bookingId), result: undefined })),
      complete: (bookingId) => mutate((s) => ({ next: completeBooking(s, bookingId), result: undefined })),
      review: (input) =>
        mutate((s) => ({
          next: submitReview(s, { ...input, author: s.profile?.name ?? 'TutorNest parent' }, newId('rv')),
          result: undefined,
        })),
      send: (threadId, text) => mutate((s) => ({ next: sendMessage(s, threadId, text, newId('msg')), result: undefined })),
      toggleHomework: (id) => mutate((s) => ({ next: toggleHomework(s, id), result: undefined })),
      toggleGoal: (id) => mutate((s) => ({ next: toggleGoal(s, id), result: undefined })),
      respondRequest: (id, accept) => mutate((s) => ({ next: respondToRequest(s, id, accept), result: undefined })),
      resetDemo: () =>
        mutate(() => ({ next: createSeedSnapshot(), result: undefined })).then(() => cleanupOldPhotos(null)),
    }),
    [status, snapshot, retry, mutate],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useAppStore(): AppStore {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}

export function useSnapshot(): Snapshot {
  return useAppStore().snapshot;
}
