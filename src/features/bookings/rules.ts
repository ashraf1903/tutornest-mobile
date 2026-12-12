import type { Booking, Mode, Slot, Snapshot } from '@/data/types';
import { classBandForGrade, parseGrade } from '@/features/learn/tamil-nadu';
import { isFuture, nowIso } from '@/features/schedule/time';

export class DemoRuleError extends Error {}

export function openSlotsFor(snapshot: Snapshot, tutorId: string, now: Date = new Date()): Slot[] {
  return snapshot.slots
    .filter((s) => s.tutorId === tutorId && s.bookingId === null && isFuture(s.start, now))
    .sort((a, b) => a.start.localeCompare(b.start));
}

export function assertSlotAvailable(snapshot: Snapshot, slotId: string, tutorId: string, now: Date = new Date()): Slot {
  const slot = snapshot.slots.find((s) => s.id === slotId);
  if (!slot || slot.tutorId !== tutorId) throw new DemoRuleError('That time slot no longer exists. Please pick another.');
  if (slot.bookingId !== null) throw new DemoRuleError('That time slot was just booked. Please choose another time.');
  if (!isFuture(slot.start, now)) throw new DemoRuleError('That time has already passed. Please choose a future slot.');
  return slot;
}

let counter = 0;
export function newId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export interface BookingRequest {
  tutorId: string;
  slotId: string;
  mode: Mode;
  subject: string;
  grade?: number;
}

export function bookSession(s: Snapshot, req: BookingRequest, bookingId: string): Snapshot {
  const tutor = s.tutors.find((t) => t.id === req.tutorId);
  if (!tutor) throw new DemoRuleError('Tutor not found.');
  if (!tutor.modes.includes(req.mode)) throw new DemoRuleError('This tutor does not offer that delivery mode.');
  if (s.bookings.some((b) => b.id === bookingId)) return s; // repeated tap with the same request id
  if (req.grade !== undefined) {
    const grade = parseGrade(req.grade);
    if (!grade || !tutor.classes.includes(classBandForGrade(grade))) throw new DemoRuleError('This tutor does not teach the selected class.');
  }
  const slot = assertSlotAvailable(s, req.slotId, req.tutorId);
  const booking: Booking = {
    id: bookingId,
    tutorId: tutor.id,
    slotId: slot.id,
    start: slot.start,
    durationMin: slot.durationMin,
    mode: req.mode,
    subject: req.subject,
    grade: req.grade,
    priceInr: tutor.price[req.mode] ?? 0,
    status: 'upcoming',
    createdAt: nowIso(),
    completedAt: null,
    cancelledAt: null,
    reviewId: null,
  };
  return {
    ...s,
    slots: s.slots.map((x) => (x.id === slot.id ? { ...x, bookingId } : x)),
    bookings: [...s.bookings, booking],
  };
}

function requireUpcoming(s: Snapshot, bookingId: string): Booking {
  const booking = s.bookings.find((b) => b.id === bookingId);
  if (!booking) throw new DemoRuleError('Booking not found.');
  if (booking.status !== 'upcoming') throw new DemoRuleError('Only upcoming bookings can be changed.');
  return booking;
}

/** Moves a booking to a new slot. Throws without changes if the new slot is unavailable, so the original stays reserved. */
export function rescheduleBooking(s: Snapshot, bookingId: string, newSlotId: string): Snapshot {
  const booking = requireUpcoming(s, bookingId);
  if (booking.slotId === newSlotId) throw new DemoRuleError('Please choose a different time.');
  const slot = assertSlotAvailable(s, newSlotId, booking.tutorId);
  return {
    ...s,
    slots: s.slots.map((x) =>
      x.id === booking.slotId ? { ...x, bookingId: null } : x.id === slot.id ? { ...x, bookingId: booking.id } : x,
    ),
    bookings: s.bookings.map((b) => (b.id === booking.id ? { ...b, slotId: slot.id, start: slot.start } : b)),
  };
}

export function cancelBooking(s: Snapshot, bookingId: string): Snapshot {
  const booking = requireUpcoming(s, bookingId);
  return {
    ...s,
    slots: s.slots.map((x) => (x.id === booking.slotId && x.bookingId === booking.id ? { ...x, bookingId: null } : x)),
    bookings: s.bookings.map((b) => (b.id === booking.id ? { ...b, status: 'cancelled', cancelledAt: nowIso() } : b)),
  };
}

export function completeBooking(s: Snapshot, bookingId: string): Snapshot {
  const booking = s.bookings.find((b) => b.id === bookingId);
  if (!booking) throw new DemoRuleError('Booking not found.');
  if (booking.status === 'completed') return s;
  if (booking.status === 'cancelled') throw new DemoRuleError('A cancelled booking cannot be completed.');
  return {
    ...s,
    bookings: s.bookings.map((b) => (b.id === booking.id ? { ...b, status: 'completed', completedAt: nowIso() } : b)),
  };
}

export function sortUpcoming(bookings: Booking[]): Booking[] {
  return bookings.filter((b) => b.status === 'upcoming').sort((a, b) => a.start.localeCompare(b.start));
}

export function nextBookedClass(bookings: Booking[], now = new Date()): Booking | undefined {
  return sortUpcoming(bookings).find((booking) =>
    !booking.id.startsWith('bk-seed-') &&
    Date.parse(booking.start) + booking.durationMin * 60_000 > now.getTime()
  );
}

export function sortHistory(bookings: Booking[]): Booking[] {
  return bookings.filter((b) => b.status !== 'upcoming').sort((a, b) => b.start.localeCompare(a.start));
}
