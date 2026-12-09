import type { Profile, Role } from '@/data/types';
import { DEMO_PARENT, DEMO_STUDENT, DEMO_TUTOR } from '@/data/seed';

export interface ProfileDraft {
  name: string;
  classOrQualification: string;
  subjects: string[];
  location: string;
  photoUri: string | null;
}

export type ProfileErrors = Partial<Record<'name' | 'classOrQualification' | 'subjects' | 'location', string>>;

export const isLearner = (role: Role) => role !== 'tutor';

export function roleLabel(role: Role): string {
  return role === 'parent' ? 'Parent' : role === 'student' ? 'Student' : 'Tutor';
}

export function demoDraftFor(role: Role): ProfileDraft {
  const base = role === 'parent' ? DEMO_PARENT : role === 'student' ? DEMO_STUDENT : DEMO_TUTOR;
  return { ...base, subjects: [...base.subjects], photoUri: null };
}

export function validateProfile(role: Role, d: ProfileDraft): ProfileErrors {
  const e: ProfileErrors = {};
  if (d.name.trim().length < 2) e.name = 'Enter a name with at least 2 letters.';
  if (!d.classOrQualification.trim()) e.classOrQualification = isLearner(role) ? 'Choose the class.' : 'Enter your qualification.';
  if (d.subjects.length === 0) e.subjects = 'Pick at least one subject.';
  if (d.location.trim().length < 2) e.location = 'Enter your area or city.';
  return e;
}

export function toProfile(role: Role, d: ProfileDraft): Profile {
  return {
    role,
    name: d.name.trim(),
    photoUri: d.photoUri,
    classOrQualification: d.classOrQualification.trim(),
    subjects: d.subjects,
    location: d.location.trim(),
    updatedAt: new Date().toISOString(),
  };
}

export const LEARNER_CLASSES = ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'];
