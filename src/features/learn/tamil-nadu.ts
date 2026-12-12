import type { ClassBand } from '@/data/types';
import type { Subject } from './subjects';

export const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
export type Grade = (typeof GRADES)[number];

export const TEXTBOOKS = 'https://textbookcorp.tn.gov.in/textbook1.php';
export const SCHOOL_GROUPS = 'https://dge.tn.gov.in/docs/examina/HSE_E.pdf#page=13';

const languages = ['Tamil', 'English'] as const;
const primary = [...languages, 'Mathematics', 'Environmental Studies'] as const;
const middle = [...languages, 'Mathematics', 'Science', 'Social Studies'] as const;

// The app offers these four combinations from the DGE school groups.
export const GROUPS = {
  computing: { label: 'Computer Science', subjects: ['Mathematics', 'Physics', 'Chemistry', 'Computer Science'] },
  biology: { label: 'Biology', subjects: ['Mathematics', 'Physics', 'Chemistry', 'Biology'] },
  commerce: { label: 'Commerce', subjects: ['Economics', 'Commerce', 'Accountancy', 'Computer Applications'] },
  humanities: { label: 'Humanities', subjects: ['Geography', 'History', 'Economics', 'Political Science'] },
} as const satisfies Record<string, { label: string; subjects: readonly Subject[] }>;
export type Group = keyof typeof GROUPS;

export function subjectsForGrade(grade: Grade, group: Group): readonly Subject[] {
  if (grade <= 2) return primary;
  if (grade <= 10) return middle;
  return [...languages, ...GROUPS[group].subjects];
}

export function parseGrade(value: string | number | undefined): Grade | undefined {
  const match = /^(?:Class )?(1[0-2]|[1-9])$/i.exec(String(value).trim());
  return match ? Number(match[1]) as Grade : undefined;
}

export function classBandForGrade(grade: Grade): ClassBand {
  if (grade <= 5) return '1-5';
  if (grade <= 8) return '6-8';
  if (grade <= 10) return '9-10';
  return '11-12';
}

type Topic = readonly [label: string, article: string, practice?: string];
type GradeTopics = Partial<Record<Subject, Topic>>;

// Original practice selections at each level, with encyclopedia article titles for background reading.
const topics: Record<Grade, GradeTopics> = {
  1: { Tamil: ['உயிரெழுத்துகள்', 'Tamil script'], English: ['Alphabet sounds', 'English alphabet'], Mathematics: ['Counting objects', 'Counting'], 'Environmental Studies': ['Parts of a plant', 'Plant'] },
  2: { Tamil: ['மெய்யெழுத்துகள்', 'Tamil script'], English: ['Naming words', 'Noun'], Mathematics: ['Tens and ones', 'Place value'], 'Environmental Studies': ['Healthy food', 'Healthy diet', 'Think about a breakfast of idli, sambar and banana. Name two ingredients that come from plants.'] },
  3: { Tamil: ['உயிர்மெய்யெழுத்துகள்', 'Tamil script'], English: ['Action words', 'Verb'], Mathematics: ['Multiplication as groups', 'Multiplication'], Science: ['Plants around us', 'Plant'], 'Social Studies': ['Local government', 'Panchayati raj in India'] },
  4: { Tamil: ['பெயர்ச்சொல்', 'Noun'], English: ['Describing words', 'Adjective'], Mathematics: ['Fractions of a whole', 'Fraction'], Science: ['States of matter', 'State of matter'], 'Social Studies': ['Tamil Nadu on a map', 'Tamil Nadu'] },
  5: { Tamil: ['திருக்குறள்', 'Tirukkural'], English: ['Simple past tense', 'Past tense'], Mathematics: ['Decimal place value', 'Decimal'], Science: ['The water cycle', 'Water cycle'], 'Social Studies': ['Rivers of Tamil Nadu', 'Kaveri', 'Find the Kaveri and the Bay of Bengal on a map. Trace the route the river takes before it reaches the sea.'] },
  6: { Tamil: ['பெயர்ச்சொல், வினைச்சொல்', 'Tamil grammar'], English: ['Subject and verb', 'Subject (grammar)'], Mathematics: ['Whole numbers', 'Natural number'], Science: ['Measuring length', 'Measurement'], 'Social Studies': ['Indus Valley Civilisation', 'Indus Valley Civilisation'] },
  7: { Tamil: ['செய்யுள்', 'Tamil poetry'], English: ['Direct and reported speech', 'Reported speech'], Mathematics: ['Integers on a number line', 'Integer'], Science: ['Heat and temperature', 'Heat', 'A steel spoon left in hot rasam warms at the handle. How did heat travel from the rasam to the handle?'], 'Social Studies': ['The Chola period', 'Chola dynasty'] },
  8: { Tamil: ['திருக்குறள்', 'Tirukkural'], English: ['Active and passive voice', 'Passive voice'], Mathematics: ['Fractions and rational numbers', 'Fraction', 'Mark −3/4 and 1/2 on a number line. Which number is farther from zero?'], Science: ['Force and pressure', 'Pressure'], 'Social Studies': ['Citizenship', 'Citizenship'] },
  9: { Tamil: ['சங்க இலக்கியம்', 'Sangam literature'], English: ['Clauses and sentence structure', 'Clause'], Mathematics: ['Real numbers', 'Real number'], Science: ['Motion and acceleration', 'Acceleration'], 'Social Studies': ['Early human societies', 'Prehistory'] },
  10: { Tamil: ['யாப்பிலக்கணம்', 'Tamil prosody'], English: ['Conditional sentences', 'Conditional sentence'], Mathematics: ['Coordinate geometry', 'Analytic geometry'], Science: ['Newton’s laws of motion', "Newton's laws of motion"], 'Social Studies': ['The Indian Constitution', 'Constitution of India'] },
  11: { Tamil: ['தமிழ் இலக்கியம்', 'Tamil literature'], English: ['Writing a summary', 'Summary'], Mathematics: ['Sets and functions', 'Function (mathematics)'], Physics: ['Laws of motion', "Newton's laws of motion"], Chemistry: ['Atomic structure', 'Atom'], Biology: ['Cell structure', 'Cell (biology)'], 'Computer Science': ['Algorithms and flowcharts', 'Flowchart'], Economics: ['Demand and supply', 'Supply and demand'], Commerce: ['Forms of business', 'Business'], Accountancy: ['Journal entries', 'Double-entry bookkeeping'], 'Computer Applications': ['HTML basics', 'HTML'], Geography: ['Landforms', 'Landform'], History: ['Early civilisations', 'Cradle of civilization'], 'Political Science': ['State and government', 'State (polity)'] },
  12: { Tamil: ['தமிழ் உரைநடை', 'Tamil literature'], English: ['Writing a formal report', 'Report'], Mathematics: ['Matrices and determinants', 'Determinant'], Physics: ['Electrostatics', 'Electrostatics'], Chemistry: ['Electrochemistry', 'Electrochemistry'], Biology: ['Inheritance and genetics', 'Mendelian inheritance'], 'Computer Science': ['Functions in Python', 'Python (programming language)'], Economics: ['National income', 'National accounts'], Commerce: ['Principles of management', 'Management'], Accountancy: ['Partnership accounts', 'Partnership (accounting)'], 'Computer Applications': ['Relational databases', 'Relational database'], Geography: ['Population and settlement', 'Human settlement'], History: ['The Indian freedom movement', 'Indian independence movement'], 'Political Science': ['Indian federalism', 'Federalism in India'] },
};

export function practiceTopic(grade: Grade, subject: Subject): Topic | undefined {
  return topics[grade][subject];
}
