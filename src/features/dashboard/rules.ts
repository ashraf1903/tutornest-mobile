import type { Snapshot } from '@/data/types';
import { DemoRuleError } from '@/features/bookings/rules';

export function toggleHomework(s: Snapshot, id: string): Snapshot {
  if (!s.dashboard.homework.some((h) => h.id === id)) throw new DemoRuleError('Homework not found.');
  return { ...s, dashboard: { ...s.dashboard, homework: s.dashboard.homework.map((h) => (h.id === id ? { ...h, done: !h.done } : h)) } };
}

export function toggleGoal(s: Snapshot, id: string): Snapshot {
  const goals = s.dashboard.learner.goals;
  if (!goals.some((g) => g.id === id)) throw new DemoRuleError('Goal not found.');
  return { ...s, dashboard: { ...s.dashboard, learner: { ...s.dashboard.learner, goals: goals.map((g) => (g.id === id ? { ...g, done: !g.done } : g)) } } };
}

/** Accepting a request adds it to the tutor's teaching schedule. */
export function respondToRequest(s: Snapshot, id: string, accept: boolean): Snapshot {
  const req = s.dashboard.requests.find((r) => r.id === id);
  if (!req) throw new DemoRuleError('Request not found.');
  if (req.status !== 'pending') return s;
  return {
    ...s,
    dashboard: { ...s.dashboard, requests: s.dashboard.requests.map((r) => (r.id === id ? { ...r, status: accept ? 'accepted' : 'declined' } : r)) },
    teachingSessions: accept
      ? [...s.teachingSessions, { id: `ts-${req.id}`, studentName: req.studentName, className: req.className, subject: req.subject, start: req.start, durationMin: 60, mode: req.mode }]
      : s.teachingSessions,
  };
}
