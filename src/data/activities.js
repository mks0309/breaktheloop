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

export function getNextDifficulty(current) {
  if (current === 'easy') return 'moderate';
  if (current === 'moderate') return 'bold';
  return 'bold';
}

/**
 * Deterministic "Challenge of the Day" — same for every visitor on a given calendar date.
 */
export function getDailyOfficialChallenge(date = new Date()) {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const seed = y * 10000 + m * 100 + d;
  // Simple deterministic hash
  const hash = Math.abs(Math.imul(seed ^ 0x5bd1e995, 0x27d4eb2d));
  const activity = ACTIVITIES[hash % ACTIVITIES.length];
  return { ...activity, isDailyOfficial: true };
}

/**
 * Picks a fresh, non-repeating activity matching category, difficulty, and time window.
 * Includes any user-created custom challenges.
 */
export function pickActivity({
  category = 'Random',
  difficulty = 'moderate',
  timeWindow = 'any',
  excludeIds = [],
  customActivities = [],
  surprise = false,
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

  const unseen = pool.filter((item) => !excludeIds.includes(item.id));
  const candidates = unseen.length > 0 ? unseen : pool;
  const index = Math.floor(Math.random() * candidates.length);
  return candidates[index];
}
