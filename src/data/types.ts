export type Role = 'parent' | 'student' | 'tutor';
export type Mode = 'online' | 'home';
export type ClassBand = '1-5' | '6-8' | '9-10' | '11-12';
export type BookingStatus = 'upcoming' | 'completed' | 'cancelled';

export interface Profile {
  role: Role;
  name: string;
  /** file:// URI in app storage (native), data: URI (web) or null for the default avatar. */
  photoUri: string | null;
  /** Class for learners (parent / student) or qualification for tutors. */
  classOrQualification: string;
  subjects: string[];
  location: string;
  updatedAt: string;
}

export type PortraitKey =
  | 'priya-sharma'
  | 'arjun-ravi'
  | 'meena-krishnan'
  | 'rahul-verma'
  | 'divya-natarajan'
  | 'karthik-subramanian'
  | 'parent-anitha'
  | 'student-kavin';

export interface Tutor {
  id: string;
  name: string;
  portrait: PortraitKey;
  subjects: string[];
  qualification: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  distanceKm: number;
  modes: Mode[];
  classes: ClassBand[];
  price: Partial<Record<Mode, number>>;
  languages: string[];
  about: string;
}

export interface Slot {
  id: string;
  tutorId: string;
  /** ISO 8601 with +05:30 offset (Asia/Kolkata). */
  start: string;
  durationMin: number;
  bookingId: string | null;
}

export interface Booking {
  id: string;
  tutorId: string;
  slotId: string;
  start: string;
  durationMin: number;
  mode: Mode;
  subject: string;
  grade?: number;
  priceInr: number;
  status: BookingStatus;
  createdAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  reviewId: string | null;
}

export interface Thread {
  id: string;
  tutorId: string;
  /** Seeded presence indicator — demo data, not live. */
  online: boolean;
}

export interface Message {
  id: string;
  threadId: string;
  from: 'me' | 'tutor';
  text: string;
  sentAt: string;
}

export interface Review {
  id: string;
  tutorId: string;
  bookingId: string | null;
  author: string;
  rating: number;
  text: string;
  createdAt: string;
}

export interface Progress {
  learnerName: string;
  performanceScore: number;
  weekly: { label: string; score: number }[];
  attendance: { attended: number; total: number };
  assignments: { submitted: number; total: number };
  topicMastery: { topic: string; percent: number }[];
}

export interface TeachingSession {
  id: string;
  studentName: string;
  className: string;
  subject: string;
  start: string;
  durationMin: number;
  mode: Mode;
}

export interface Snapshot {
  version: number;
  demoStartDate: string;
  profile: Profile | null;
  tutors: Tutor[];
  slots: Slot[];
  bookings: Booking[];
  threads: Thread[];
  messages: Message[];
  reviews: Review[];
  progress: Progress;
  teachingSessions: TeachingSession[];
  dashboard: DashboardData;
}

export interface Homework {
  id: string;
  subject: string;
  title: string;
  /** ISO due time (IST). */
  due: string;
  done: boolean;
}

export type ActivityKind = 'class' | 'review' | 'message' | 'homework' | 'badge' | 'payment';

export interface ActivityItem {
  id: string;
  kind: ActivityKind;
  text: string;
  at: string;
}

export type BadgeIcon = 'flame' | 'star' | 'trophy' | 'book' | 'target' | 'zap';

export interface Badge {
  id: string;
  label: string;
  caption: string;
  icon: BadgeIcon;
  earned: boolean;
}

export interface LearnerStats {
  childName: string;
  childClass: string;
  streakDays: number;
  xp: number;
  level: number;
  nextLevelXp: number;
  classesThisMonth: number;
  hoursThisMonth: number;
  spendThisMonthInr: number;
  weeklyMinutes: { label: string; minutes: number }[];
  subjectScores: { subject: string; percent: number }[];
  goals: { id: string; label: string; done: boolean }[];
  badges: Badge[];
}

export interface TutorStudent {
  id: string;
  name: string;
  className: string;
  subject: string;
  progress: number;
  sessions: number;
}

export interface TutorStats {
  earningsThisMonthInr: number;
  pendingPayoutInr: number;
  sessionsThisMonth: number;
  hoursThisMonth: number;
  rating: number;
  responseRate: number;
  repeatStudentRate: number;
  weeklyEarnings: { label: string; amount: number }[];
  students: TutorStudent[];
}

export interface BookingRequest {
  id: string;
  parentName: string;
  studentName: string;
  className: string;
  subject: string;
  mode: Mode;
  start: string;
  priceInr: number;
  status: 'pending' | 'accepted' | 'declined';
}

export interface DashboardData {
  homework: Homework[];
  activity: ActivityItem[];
  learner: LearnerStats;
  tutor: TutorStats;
  requests: BookingRequest[];
}
