interface Lesson {
  title: string;
  video: number;
  poster: number;
  language: string;
  source: { label: string; url: string };
}

const lessons: Record<string, Lesson> = {
  mathematics: {
    title: 'Adding Fractions',
    video: require('../../assets/lessons/fractions-lesson.mp4'),
    poster: require('../../assets/lessons/fractions-poster.jpg'),
    language: 'English',
    source: { label: 'Wikipedia · Fraction', url: 'https://en.wikipedia.org/wiki/Fraction' },
  },
  science: {
    title: 'Photosynthesis',
    video: require('../../assets/lessons/photosynthesis-lesson.mp4'),
    poster: require('../../assets/lessons/photosynthesis-poster.jpg'),
    language: 'English',
    source: { label: 'Wikipedia · Photosynthesis', url: 'https://en.wikipedia.org/wiki/Photosynthesis' },
  },
  tamil: {
    title: 'உயிரெழுத்துகள்',
    video: require('../../assets/lessons/tamil-vowels-lesson.mp4'),
    poster: require('../../assets/lessons/tamil-vowels-poster.jpg'),
    language: 'தமிழ்',
    source: { label: 'விக்கிப்பீடியா · தமிழ் எழுத்து முறை', url: 'https://ta.wikipedia.org/wiki/தமிழ்_எழுத்து_முறை' },
  },
  english: {
    title: 'Action Verbs',
    video: require('../../assets/lessons/action-verbs-lesson.mp4'),
    poster: require('../../assets/lessons/action-verbs-poster.jpg'),
    language: 'English',
    source: { label: 'Wikipedia · English verbs', url: 'https://en.wikipedia.org/wiki/English_verbs' },
  },
  'computer science': {
    title: 'What Is an Algorithm?',
    video: require('../../assets/lessons/algorithms-lesson.mp4'),
    poster: require('../../assets/lessons/algorithms-poster.jpg'),
    language: 'English',
    source: { label: 'Wikipedia · Algorithm', url: 'https://en.wikipedia.org/wiki/Algorithm' },
  },
  'social studies': {
    title: 'Reading Map Directions',
    video: require('../../assets/lessons/map-directions-lesson.mp4'),
    poster: require('../../assets/lessons/map-directions-poster.jpg'),
    language: 'English',
    source: { label: 'Wikipedia · Cardinal direction', url: 'https://en.wikipedia.org/wiki/Cardinal_direction' },
  },
};

export function lessonForSubject(subject: string): Lesson | undefined {
  const normalized = subject.trim().toLowerCase();
  if (normalized === 'math' || normalized === 'maths') return lessons.mathematics;
  return Object.hasOwn(lessons, normalized) ? lessons[normalized] : undefined;
}
