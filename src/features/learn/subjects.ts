import { Atom, BookA, Calculator, ChartColumn, FlaskConical, Globe2, Languages, Laptop, Leaf, type LucideIcon } from 'lucide-react-native';

export const SUBJECT_META = {
  Mathematics: { icon: Calculator, tint: '#6D28D9', blurb: 'Numbers, algebra & geometry', article: 'Mathematics', topics: ['Fraction', 'Algebra', 'Geometry', 'Pythagorean theorem'] },
  Science: { icon: Atom, tint: '#0F766E', blurb: 'Physics, chemistry & biology', article: 'Science', topics: ['Photosynthesis', 'Gravity', 'Water cycle', 'Cell (biology)'] },
  English: { icon: BookA, tint: '#BE185D', blurb: 'Reading, grammar & writing', article: 'English language', topics: ['Noun', 'Verb', 'Poetry', 'Punctuation'] },
  Tamil: { icon: Languages, tint: '#B45309', blurb: 'Ilakkanam & literature', article: 'Tamil language', topics: ['Tirukkural', 'Tamil script', 'Tamil literature'] },
  'Social Studies': { icon: Globe2, tint: '#1D4ED8', blurb: 'History, civics & geography', article: 'Social studies', topics: ['Democracy', 'Constitution of India', 'Indus Valley Civilisation', 'Continent'] },
  'Computer Science': { icon: Laptop, tint: '#4C1D95', blurb: 'Coding & digital skills', article: 'Computer science', topics: ['Algorithm', 'Computer programming', 'Internet', 'Python (programming language)'] },
  'Environmental Studies': { icon: Leaf, tint: '#0F766E', blurb: 'Our surroundings and daily life', article: 'Natural environment', topics: [] },
  Physics: { icon: Atom, tint: '#0F766E', blurb: 'Matter, motion and energy', article: 'Physics', topics: [] },
  Chemistry: { icon: FlaskConical, tint: '#7C3AED', blurb: 'Elements, compounds and reactions', article: 'Chemistry', topics: [] },
  Biology: { icon: Leaf, tint: '#047857', blurb: 'Living things and their environments', article: 'Biology', topics: [] },
  Economics: { icon: ChartColumn, tint: '#1D4ED8', blurb: 'Markets and the economy', article: 'Economics', topics: [] },
  Commerce: { icon: ChartColumn, tint: '#9A3412', blurb: 'Business and trade', article: 'Commerce', topics: [] },
  Accountancy: { icon: Calculator, tint: '#6D28D9', blurb: 'Financial records and statements', article: 'Accounting', topics: [] },
  'Computer Applications': { icon: Laptop, tint: '#4C1D95', blurb: 'Software and web applications', article: 'Application software', topics: [] },
  Geography: { icon: Globe2, tint: '#0F766E', blurb: 'Land, climate and people', article: 'Geography', topics: [] },
  History: { icon: BookA, tint: '#B45309', blurb: 'Societies and events over time', article: 'History', topics: [] },
  'Political Science': { icon: Globe2, tint: '#1D4ED8', blurb: 'Government and citizenship', article: 'Political science', topics: [] },
} satisfies Record<string, { icon: LucideIcon; tint: string; blurb: string; article: string; topics: string[] }>;

export type Subject = keyof typeof SUBJECT_META;
export const isSubject = (s: string | undefined): s is Subject => !!s && Object.hasOwn(SUBJECT_META, s);

// Keep the existing booking subject key for Social Science.
export const subjectLabel = (subject: string) => subject === 'Social Studies' ? 'Social Science' : subject;
