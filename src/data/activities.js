import { ACTIVITIES_PART_1 } from './activitiesPart1.js';
import { ACTIVITIES_PART_2 } from './activitiesPart2.js';

export const ACTIVITIES = [...ACTIVITIES_PART_1, ...ACTIVITIES_PART_2];

export const CATEGORIES = [
  'Random',
  'Physical',
  'Mental',
  'Social',
  'Creative',
  'Courage',
  'Discipline',
  'Exploration',
  'Learning',
];

export const DIFFICULTIES = [
  {
    id: 'easy',
    label: 'EASY',
    shortDesc: 'Small actions to overcome everyday inertia.',
    level: 1,
  },
  {
    id: 'moderate',
    label: 'MODERATE',
    shortDesc: 'Activities requiring deliberate effort or initiative.',
    level: 2,
  },
  {
    id: 'bold',
    label: 'BOLD',
    shortDesc: 'Challenges that genuinely stretch your comfort zone.',
    level: 3,
  },
];

export const TIME_WINDOWS = [
  { id: 'any', label: 'ANY TIME', min: 0, max: 999 },
  { id: 'quick', label: '5–15M', min: 5, max: 15 },
  { id: 'medium', label: '16–30M', min: 16, max: 30 },
  { id: 'deep', label: '31–60M', min: 31, max: 60 },
];

/**
 * Circadian time-of-day context so suggestions feel immediately doable right now.
 */
export function getCircadianContext(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) {
    return { period: 'morning', label: 'MORNING WINDOW', isLateNight: false };
  }
  if (hour >= 12 && hour < 17) {
    return { period: 'midday', label: 'MIDDAY RESET', isLateNight: false };
  }
  if (hour >= 17 && hour < 21) {
    return { period: 'evening', label: 'EVENING SHIFT', isLateNight: false };
  }
  return { period: 'night', label: 'LATE-NIGHT MODE', isLateNight: true };
}

const DAYLIGHT_ONLY_REGEX =
  /\b(sunrise|sunset|farmers market|street market|museum|art gallery|bookstore|bookshop|library|barista|cafe|café|commute|park|bus|metro|train|hill|stadium|rooftop|restaurant|meetup|shopkeeper|sunlight)\b/i;

export function getNextDifficulty(current) {
  if (current === 'easy') return 'moderate';
  if (current === 'moderate') return 'bold';
  return 'bold';
}

export function getDailyOfficialChallenge(date = new Date()) {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const seed = y * 10000 + m * 100 + d;
  const hash = Math.abs(Math.imul(seed ^ 0x5bd1e995, 0x27d4eb2d));
  const activity = ACTIVITIES[hash % ACTIVITIES.length];
  return { ...activity, isDailyOfficial: true };
}

export function pickActivity({
  category = 'Random',
  difficulty = 'moderate',
  timeWindow = 'any',
  excludeIds = [],
  customActivities = [],
  surprise = false,
  respectCircadian = true,
}) {
  let pool = [...ACTIVITIES, ...customActivities];

  if (!surprise) {
    if (category && category !== 'Random') {
      const catPool = pool.filter((item) => item.category === category);
      if (catPool.length > 0) pool = catPool;
    }
    if (difficulty) {
      const diffPool = pool.filter((item) => item.difficulty === difficulty);
      if (diffPool.length > 0) pool = diffPool;
    }
    if (timeWindow && timeWindow !== 'any') {
      const tw = TIME_WINDOWS.find((t) => t.id === timeWindow);
      if (tw) {
        const timePool = pool.filter(
          (item) => item.estimatedMinutes >= tw.min && item.estimatedMinutes <= tw.max
        );
        if (timePool.length > 0) pool = timePool;
      }
    }
  }

  // At late night (9 PM - 5 AM), prefer indoor/doable-now challenges when available
  if (respectCircadian && getCircadianContext().isLateNight) {
    const nightFriendly = pool.filter((item) => !DAYLIGHT_ONLY_REGEX.test(item.mission));
    if (nightFriendly.length >= 3) {
      pool = nightFriendly;
    }
  }

  const unseen = pool.filter((item) => !excludeIds.includes(item.id));
  const candidates = unseen.length > 0 ? unseen : pool;
  const index = Math.floor(Math.random() * candidates.length);
  return candidates[index];
}
