import { Atom, BookA, Calculator, Globe2, Languages, Laptop, type LucideIcon } from 'lucide-react-native';
import type { SUBJECTS } from '@/data/seed';

export type Subject = (typeof SUBJECTS)[number];

export const SUBJECT_META: Record<Subject, { icon: LucideIcon; tint: string; blurb: string; article: string; topics: string[] }> = {
  Mathematics: { icon: Calculator, tint: '#6D28D9', blurb: 'Numbers, algebra & geometry', article: 'Mathematics', topics: ['Fraction', 'Algebra', 'Geometry', 'Pythagorean theorem'] },
  Science: { icon: Atom, tint: '#0F766E', blurb: 'Physics, chemistry & biology', article: 'Science', topics: ['Photosynthesis', 'Gravity', 'Water cycle', 'Cell (biology)'] },
  English: { icon: BookA, tint: '#BE185D', blurb: 'Reading, grammar & writing', article: 'English language', topics: ['Noun', 'Verb', 'Poetry', 'Punctuation'] },
  Tamil: { icon: Languages, tint: '#B45309', blurb: 'Ilakkanam & literature', article: 'Tamil language', topics: ['Tirukkural', 'Tamil script', 'Tamil literature'] },
  'Social Studies': { icon: Globe2, tint: '#1D4ED8', blurb: 'History, civics & geography', article: 'Social studies', topics: ['Democracy', 'Constitution of India', 'Indus Valley Civilisation', 'Continent'] },
  'Computer Science': { icon: Laptop, tint: '#4C1D95', blurb: 'Coding & digital skills', article: 'Computer science', topics: ['Algorithm', 'Computer programming', 'Internet', 'Python (programming language)'] },
};

export const isSubject = (s: string | undefined): s is Subject => !!s && s in SUBJECT_META;
