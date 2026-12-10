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

export function getNextDifficulty(current) {
  if (current === 'easy') return 'moderate';
  if (current === 'moderate') return 'bold';
  return 'bold';
}

/**
 * Picks a fresh, non-repeating activity matching category & difficulty.
 * Falls back gracefully if all items in a filtered pool have been seen recently.
 */
export function pickActivity({
  category = 'Random',
  difficulty = 'moderate',
  excludeIds = [],
  surprise = false,
}) {
  let pool = ACTIVITIES;

  if (!surprise) {
    if (category && category !== 'Random') {
      pool = pool.filter((item) => item.category === category);
    }
    if (difficulty) {
      const diffPool = pool.filter((item) => item.difficulty === difficulty);
      if (diffPool.length > 0) {
        pool = diffPool;
      }
    }
  }

  const unseen = pool.filter((item) => !excludeIds.includes(item.id));
  const candidates = unseen.length > 0 ? unseen : pool;
  const index = Math.floor(Math.random() * candidates.length);
  return candidates[index];
}
