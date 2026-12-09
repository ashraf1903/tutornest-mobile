import { addDays, istDateKey, istIso, weekdayOf } from '@/features/schedule/time';
import type { Booking, Message, Progress, Review, Slot, Snapshot, TeachingSession, Thread, Tutor } from './types';

/** Bump when the snapshot shape changes; older snapshots are re-seeded. */
export const SNAPSHOT_VERSION = 1;

export const SUBJECTS = ['Mathematics', 'Science', 'English', 'Tamil', 'Social Studies', 'Computer Science'] as const;

export const CLASS_BANDS = [
  { value: '1-5', label: 'Class 1–5' },
  { value: '6-8', label: 'Class 6–8' },
  { value: '9-10', label: 'Class 9–10' },
  { value: '11-12', label: 'Class 11–12' },
] as const;

export const DEMO_PARENT = {
  name: 'Anitha Kumar',
  classOrQualification: 'Class 8',
  subjects: ['Mathematics', 'Science'],
  location: 'Anna Nagar, Chennai',
};
export const DEMO_STUDENT = {
  name: 'Kavin Kumar',
  classOrQualification: 'Class 8',
  subjects: ['Mathematics', 'English'],
  location: 'Anna Nagar, Chennai',
};
export const DEMO_TUTOR = {
  name: 'Sneha Iyer',
  classOrQualification: 'M.Sc Physics',
  subjects: ['Science', 'Mathematics'],
  location: 'T. Nagar, Chennai',
};

export const TUTORS: Tutor[] = [
  {
    id: 'priya-sharma',
    name: 'Priya Sharma',
    portrait: 'priya-sharma',
    subjects: ['Mathematics', 'Science'],
    qualification: 'B.Sc Mathematics',
    experienceYears: 6,
    rating: 4.8,
    reviewCount: 120,
    distanceKm: 5,
    modes: ['online', 'home'],
    classes: ['6-8', '9-10', '11-12'],
    price: { online: 600, home: 800 },
    languages: ['English', 'Tamil', 'Hindi'],
    about:
      'Patient maths tutor who turns tricky topics into small, confident steps. Focuses on concepts first, then exam-style practice with weekly progress notes for parents.',
  },
  {
    id: 'arjun-ravi',
    name: 'Arjun Ravi',
    portrait: 'arjun-ravi',
    subjects: ['Science', 'Computer Science'],
    qualification: 'B.Tech Computer Science',
    experienceYears: 4,
    rating: 4.7,
    reviewCount: 98,
    distanceKm: 3.2,
    modes: ['online', 'home'],
    classes: ['6-8', '9-10'],
    price: { online: 550, home: 750 },
    languages: ['English', 'Tamil'],
    about: 'Hands-on science and coding sessions with simple experiments, visual notes and beginner-friendly Python projects.',
  },
  {
    id: 'meena-krishnan',
    name: 'Meena Krishnan',
    portrait: 'meena-krishnan',
    subjects: ['English', 'Social Studies'],
    qualification: 'M.A. English',
    experienceYears: 8,
    rating: 4.9,
    reviewCount: 86,
    distanceKm: 7,
    modes: ['online'],
    classes: ['1-5', '6-8', '9-10'],
    price: { online: 500 },
    languages: ['English', 'Tamil', 'Malayalam'],
    about: 'Builds reading confidence, grammar and creative writing through stories, debates and short daily exercises.',
  },
  {
    id: 'rahul-verma',
    name: 'Rahul Verma',
    portrait: 'rahul-verma',
    subjects: ['Science', 'Mathematics'],
    qualification: 'M.Sc Chemistry',
    experienceYears: 7,
    rating: 4.6,
    reviewCount: 64,
    distanceKm: 2.5,
    modes: ['home'],
    classes: ['9-10', '11-12'],
    price: { home: 900 },
    languages: ['English', 'Hindi'],
    about: 'Board-exam focused chemistry and maths coaching at home with past-paper drills and revision plans.',
  },
  {
    id: 'divya-natarajan',
    name: 'Divya Natarajan',
    portrait: 'divya-natarajan',
    subjects: ['Tamil', 'Social Studies'],
    qualification: 'M.A. Tamil Literature',
    experienceYears: 5,
    rating: 4.8,
    reviewCount: 75,
    distanceKm: 4,
    modes: ['online', 'home'],
    classes: ['1-5', '6-8'],
    price: { online: 450, home: 650 },
    languages: ['Tamil', 'English'],
    about: 'Makes Tamil grammar and literature joyful with poems, stories and conversation practice for young learners.',
  },
  {
    id: 'karthik-subramanian',
    name: 'Karthik Subramanian',
    portrait: 'karthik-subramanian',
    subjects: ['Computer Science', 'Mathematics'],
    qualification: 'MCA',
    experienceYears: 9,
    rating: 4.7,
    reviewCount: 52,
    distanceKm: 6,
    modes: ['online'],
    classes: ['9-10', '11-12'],
    price: { online: 700 },
    languages: ['English', 'Tamil'],
    about: 'Senior-school computer science and applied maths, from algorithms to board-exam programming practicals.',
  },
];

/** Weekly teaching hours per tutor (IST). Weekday 0 = Sunday. */
const AVAILABILITY: Record<string, { days: number[]; times: string[] }> = {
  'priya-sharma': { days: [1, 2, 3, 4, 5, 6], times: ['10:00', '16:00', '17:00', '18:30'] },
  'arjun-ravi': { days: [1, 3, 5, 6, 0], times: ['11:00', '17:30', '19:00'] },
  'meena-krishnan': { days: [2, 4, 6, 0], times: ['09:30', '16:30', '18:00'] },
  'rahul-verma': { days: [1, 2, 4, 5], times: ['17:00', '19:00'] },
  'divya-natarajan': { days: [1, 3, 5, 6], times: ['10:30', '16:00', '17:30'] },
  'karthik-subramanian': { days: [2, 3, 4, 6, 0], times: ['15:00', '18:00', '20:00'] },
};

export const AVAILABILITY_DAYS = 21;

function buildSlots(startKey: string): Slot[] {
  const slots: Slot[] = [];
  for (const tutor of TUTORS) {
    const plan = AVAILABILITY[tutor.id];
    for (let offset = -7; offset < AVAILABILITY_DAYS; offset++) {
      const key = addDays(startKey, offset);
      if (!plan.days.includes(weekdayOf(key))) continue;
      for (const time of plan.times) {
        slots.push({ id: `${tutor.id}_${key}_${time.replace(':', '')}`, tutorId: tutor.id, start: istIso(key, time), durationMin: 60, bookingId: null });
      }
    }
  }
  return slots;
}

/** Ensures a slot exists (seeded bookings are pinned to fixed demo times). */
function pinSlot(slots: Slot[], tutorId: string, key: string, time: string, bookingId: string): Slot {
  const id = `${tutorId}_${key}_${time.replace(':', '')}`;
  let slot = slots.find((s) => s.id === id);
  if (!slot) {
    slot = { id, tutorId, start: istIso(key, time), durationMin: 60, bookingId: null };
    slots.push(slot);
  }
  slot.bookingId = bookingId;
  return slot;
}

export function createSeedSnapshot(now: Date = new Date()): Snapshot {
  const today = istDateKey(now);
  const slots = buildSlots(today);
  const createdAt = now.toISOString();

  const upcomingSlot = pinSlot(slots, 'priya-sharma', addDays(today, 2), '17:00', 'bk-seed-upcoming');
  const completedSlot = pinSlot(slots, 'arjun-ravi', addDays(today, -3), '17:30', 'bk-seed-completed');

  const bookings: Booking[] = [
    {
      id: 'bk-seed-upcoming',
      tutorId: 'priya-sharma',
      slotId: upcomingSlot.id,
      start: upcomingSlot.start,
      durationMin: 60,
      mode: 'online',
      subject: 'Mathematics',
      priceInr: 600,
      status: 'upcoming',
      createdAt,
      completedAt: null,
      cancelledAt: null,
      reviewId: null,
    },
    {
      id: 'bk-seed-completed',
      tutorId: 'arjun-ravi',
      slotId: completedSlot.id,
      start: completedSlot.start,
      durationMin: 60,
      mode: 'home',
      subject: 'Science',
      priceInr: 750,
      status: 'completed',
      createdAt,
      completedAt: completedSlot.start,
      cancelledAt: null,
      reviewId: null,
    },
  ];

  const threads: Thread[] = [
    { id: 'th-priya', tutorId: 'priya-sharma', online: true },
    { id: 'th-arjun', tutorId: 'arjun-ravi', online: false },
  ];

  const at = (daysAgo: number, time: string) => new Date(istIso(addDays(today, -daysAgo), time)).toISOString();
  const messages: Message[] = [
    { id: 'm1', threadId: 'th-priya', from: 'tutor', text: 'Hello! I am Priya. Happy to help Kavin with Class 8 maths.', sentAt: at(1, '18:02') },
    { id: 'm2', threadId: 'th-priya', from: 'me', text: 'Thank you! He finds fractions and algebra difficult.', sentAt: at(1, '18:05') },
    { id: 'm3', threadId: 'th-priya', from: 'tutor', text: 'No problem. We will start with fractions using visual models, then simple equations.', sentAt: at(1, '18:07') },
    { id: 'm4', threadId: 'th-priya', from: 'me', text: 'Great. See you in the online class!', sentAt: at(1, '18:10') },
    { id: 'm5', threadId: 'th-arjun', from: 'tutor', text: 'Kavin did well with the plant cell model today. Please revise chapter 2 notes.', sentAt: at(3, '19:05') },
    { id: 'm6', threadId: 'th-arjun', from: 'me', text: 'Thanks Arjun, we will revise this weekend.', sentAt: at(3, '19:20') },
  ];

  const reviews: Review[] = [
    { id: 'rv-seed-1', tutorId: 'priya-sharma', bookingId: null, author: 'Lakshmi R.', rating: 5, text: 'My daughter now enjoys algebra. Clear explanations and regular updates.', createdAt: at(12, '20:00') },
    { id: 'rv-seed-2', tutorId: 'priya-sharma', bookingId: null, author: 'Farhan M.', rating: 5, text: 'Very patient and punctual. Marks improved from 62 to 85 in one term.', createdAt: at(20, '20:00') },
    { id: 'rv-seed-3', tutorId: 'priya-sharma', bookingId: null, author: 'Deepa S.', rating: 4, text: 'Good online sessions with useful worksheets after every class.', createdAt: at(34, '20:00') },
    { id: 'rv-seed-4', tutorId: 'arjun-ravi', bookingId: null, author: 'Vikram P.', rating: 5, text: 'Science experiments at home made concepts stick. Highly recommend.', createdAt: at(9, '20:00') },
    { id: 'rv-seed-5', tutorId: 'meena-krishnan', bookingId: null, author: 'Gayathri N.', rating: 5, text: 'Reading confidence improved a lot in two months.', createdAt: at(15, '20:00') },
    { id: 'rv-seed-6', tutorId: 'rahul-verma', bookingId: null, author: 'Suresh K.', rating: 4, text: 'Strong exam preparation with past papers.', createdAt: at(18, '20:00') },
    { id: 'rv-seed-7', tutorId: 'divya-natarajan', bookingId: null, author: 'Revathi M.', rating: 5, text: 'Tamil poems are now my son’s favourite homework!', createdAt: at(7, '20:00') },
    { id: 'rv-seed-8', tutorId: 'karthik-subramanian', bookingId: null, author: 'Ajay T.', rating: 5, text: 'Explains programming logic step by step. Great for Class 12 practicals.', createdAt: at(11, '20:00') },
  ];

  const progress: Progress = {
    learnerName: 'Kavin',
    performanceScore: 87,
    weekly: [
      { label: 'Wk 1', score: 64 },
      { label: 'Wk 2', score: 70 },
      { label: 'Wk 3', score: 74 },
      { label: 'Wk 4', score: 79 },
      { label: 'Wk 5', score: 83 },
      { label: 'Wk 6', score: 87 },
    ],
    attendance: { attended: 23, total: 25 },
    assignments: { submitted: 18, total: 20 },
    topicMastery: [
      { topic: 'Fractions', percent: 90 },
      { topic: 'Algebra basics', percent: 78 },
      { topic: 'Geometry', percent: 72 },
      { topic: 'Cell biology', percent: 85 },
    ],
  };

  const teachingSessions: TeachingSession[] = [
    { id: 'ts-1', studentName: 'Kavin Kumar', className: 'Class 8', subject: 'Science', start: istIso(addDays(today, 1), '18:00'), durationMin: 60, mode: 'online' },
    { id: 'ts-2', studentName: 'Nila Prakash', className: 'Class 9', subject: 'Mathematics', start: istIso(addDays(today, 2), '16:30'), durationMin: 60, mode: 'home' },
  ];

  return {
    version: SNAPSHOT_VERSION,
    demoStartDate: today,
    profile: null,
    tutors: TUTORS.map((t) => ({ ...t, price: { ...t.price }, modes: [...t.modes], classes: [...t.classes] })),
    slots,
    bookings,
    threads,
    messages,
    reviews,
    progress,
    teachingSessions,
  };
}
