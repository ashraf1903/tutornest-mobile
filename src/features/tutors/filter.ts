import type { ClassBand, Mode, Tutor } from '@/data/types';

export interface TutorFilters {
  query: string;
  classBand: ClassBand | 'all';
  mode: Mode | 'all';
}

export const DEFAULT_FILTERS: TutorFilters = { query: '', classBand: 'all', mode: 'all' };

export function filterTutors(tutors: Tutor[], f: TutorFilters): Tutor[] {
  const q = f.query.trim().toLowerCase();
  return tutors.filter((t) => {
    const matchesQuery = !q || t.subjects.some((s) => s.toLowerCase().includes(q)) || t.name.toLowerCase().includes(q);
    const matchesClass = f.classBand === 'all' || t.classes.includes(f.classBand);
    const matchesMode = f.mode === 'all' || t.modes.includes(f.mode);
    return matchesQuery && matchesClass && matchesMode;
  });
}

export function hasActiveFilters(f: TutorFilters): boolean {
  return f.query.trim() !== '' || f.classBand !== 'all' || f.mode !== 'all';
}

export const modeLabel = (mode: Mode) => (mode === 'online' ? 'Online' : 'Home Visit');

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
