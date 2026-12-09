/** Demo scheduling helpers pinned to Asia/Kolkata (UTC+05:30, no DST). */
export const DEMO_TIME_ZONE = 'Asia/Kolkata';
const IST_OFFSET_MIN = 330;
const DAY_MS = 86_400_000;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function istParts(date: Date) {
  const shifted = new Date(date.getTime() + IST_OFFSET_MIN * 60_000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    weekday: shifted.getUTCDay(),
    hours: shifted.getUTCHours(),
    minutes: shifted.getUTCMinutes(),
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

/** YYYY-MM-DD for the given instant in IST. */
export function istDateKey(date: Date = new Date()): string {
  const p = istParts(date);
  return `${p.year}-${pad(p.month + 1)}-${pad(p.day)}`;
}

export function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const t = Date.UTC(y, m - 1, d) + days * DAY_MS;
  const nd = new Date(t);
  return `${nd.getUTCFullYear()}-${pad(nd.getUTCMonth() + 1)}-${pad(nd.getUTCDate())}`;
}

/** ISO timestamp for an IST wall-clock time, e.g. ("2026-12-10", "17:00"). */
export function istIso(dateKey: string, hhmm: string): string {
  return `${dateKey}T${hhmm}:00+05:30`;
}

export function dateKeyOf(iso: string): string {
  return istDateKey(new Date(iso));
}

export function weekdayOf(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function formatDay(dateKey: string): { weekday: string; day: number; month: string } {
  const [, m, d] = dateKey.split('-').map(Number);
  return { weekday: WEEKDAYS[weekdayOf(dateKey)], day: d, month: MONTHS[m - 1] };
}

export function formatDate(iso: string): string {
  const p = istParts(new Date(iso));
  return `${WEEKDAYS[p.weekday]}, ${p.day} ${MONTHS[p.month]} ${p.year}`;
}

export function formatShortDate(iso: string): string {
  const p = istParts(new Date(iso));
  return `${WEEKDAYS[p.weekday]}, ${p.day} ${MONTHS[p.month]}`;
}

export function formatTime(iso: string): string {
  const p = istParts(new Date(iso));
  const h12 = p.hours % 12 === 0 ? 12 : p.hours % 12;
  return `${h12}:${pad(p.minutes)} ${p.hours < 12 ? 'AM' : 'PM'}`;
}

export function formatDateTime(iso: string): string {
  return `${formatShortDate(iso)} · ${formatTime(iso)} IST`;
}

export function isFuture(iso: string, now: Date = new Date()): boolean {
  return new Date(iso).getTime() > now.getTime();
}

export function nowIso(): string {
  return new Date().toISOString();
}
