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

export const ENERGY_STATES = [
  { id: 'any', label: 'ANY STATE' },
  { id: 'low', label: 'LOW ENERGY' },
  { id: 'restless', label: 'RESTLESS' },
  { id: 'fearless', label: 'FEARLESS' },
];

const WORD_CATEGORY_MAP = {
  COURAGE: 'Courage',
  RISK: 'Courage',
  DARE: 'Courage',
  ASK: 'Courage',
  MOVE: 'Physical',
  RUN: 'Physical',
  BREATHE: 'Physical',
  STEP: 'Physical',
  CREATE: 'Creative',
  BUILD: 'Creative',
  WRITE: 'Creative',
  SPARK: 'Creative',
  EXPLORE: 'Exploration',
  DISCOVER: 'Exploration',
  WANDER: 'Exploration',
  SHIFT: 'Exploration',
  DISCIPLINE: 'Discipline',
  FOCUS: 'Discipline',
  UNPLUG: 'Discipline',
  PERSIST: 'Discipline',
  SPEAK: 'Social',
  CONNECT: 'Social',
  LISTEN: 'Social',
  LEARN: 'Learning',
  EXPERIMENT: 'Learning',
  TRY: 'Learning',
  QUESTION: 'Mental',
  READ: 'Mental',
  OBSERVE: 'Mental',
  NOTICE: 'Mental',
  CHANGE: 'Exploration',
  CHALLENGE: 'Courage',
  BEGIN: 'Discipline',
  ACT: 'Courage',
  BREAK: 'Discipline',
  START: 'Discipline',
};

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

export function getActivityById(id, customActivities = []) {
  if (!id) return null;
  return [...ACTIVITIES, ...customActivities].find((a) => a.id === id) || null;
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

/**
 * Picks a challenge seeded directly by a clicked floating word on the canvas.
 */
export function pickActivityByWord(word, { excludeIds = [], customActivities = [] } = {}) {
  const upper = String(word || '').toUpperCase();
  const all = [...ACTIVITIES, ...customActivities];

  // First try exact keyword / mission word match
  let pool = all.filter(
    (item) =>
      item.keywords.some((k) => k.toUpperCase().includes(upper)) ||
      item.headline.toUpperCase().includes(upper)
  );

  // Fallback to semantic category mapped from the clicked word
  if (pool.length === 0) {
    const mappedCat = WORD_CATEGORY_MAP[upper];
    if (mappedCat) {
      pool = all.filter((item) => item.category === mappedCat);
    }
  }

  if (pool.length === 0) pool = all;

  const unseen = pool.filter((item) => !excludeIds.includes(item.id));
  const candidates = unseen.length > 0 ? unseen : pool;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  return { ...chosen, seededWord: upper };
}

/**
 * Picks a tiny 5–10 minute easy challenge in the same category (for high-resistance days).
 */
export function pickTinyActivity({ category, excludeIds = [], customActivities = [] } = {}) {
  const all = [...ACTIVITIES, ...customActivities];
  const isTiny = (item) => item.difficulty === 'easy' && item.estimatedMinutes <= 10;

  let pool = all.filter(
    (item) => (!category || category === 'Random' || item.category === category) && isTiny(item)
  );
  if (pool.length === 0) {
    pool = all.filter(
      (item) =>
        (!category || category === 'Random' || item.category === category) &&
        item.difficulty === 'easy' &&
        item.estimatedMinutes <= 15
    );
  }
  if (pool.length === 0) {
    pool = all.filter(isTiny);
  }
  if (pool.length === 0) {
    pool = all.filter((item) => item.difficulty === 'easy');
  }

  const unseen = pool.filter((item) => !excludeIds.includes(item.id));
  const candidates = unseen.length > 0 ? unseen : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function pickActivity({
  category = 'Random',
  difficulty = 'moderate',
  timeWindow = 'any',
  energyState = 'any',
  excludeIds = [],
  customActivities = [],
  surprise = false,
  respectCircadian = true,
}) {
  let pool = [...ACTIVITIES, ...customActivities];

  if (!surprise) {
    if (energyState === 'low') {
      const lowPool = pool.filter((item) => item.difficulty === 'easy' && item.estimatedMinutes <= 20);
      if (lowPool.length > 0) pool = lowPool;
    } else if (energyState === 'restless') {
      const restlessPool = pool.filter((item) =>
        ['Physical', 'Exploration', 'Creative'].includes(item.category)
      );
      if (restlessPool.length > 0) pool = restlessPool;
    } else if (energyState === 'fearless') {
      const fearlessPool = pool.filter(
        (item) => item.difficulty === 'bold' || ['Courage', 'Social'].includes(item.category)
      );
      if (fearlessPool.length > 0) pool = fearlessPool;
    }

    if (category && category !== 'Random') {
      const catPool = pool.filter((item) => item.category === category);
      if (catPool.length > 0) pool = catPool;
    }
    if (difficulty && energyState === 'any') {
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
