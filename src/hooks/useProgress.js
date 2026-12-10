import { useState, useEffect, useCallback, useMemo } from 'react';

const STORAGE_KEY = 'break_the_loop_progress_v1';

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getPreviousDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

function computeStreaks(completedDatesSet) {
  if (!completedDatesSet || completedDatesSet.size === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const today = getLocalDateKey();
  const yesterday = getPreviousDateKey(today);

  // Current streak: active if completed today or yesterday
  let currentStreak = 0;
  let cursor = completedDatesSet.has(today)
    ? today
    : completedDatesSet.has(yesterday)
      ? yesterday
      : null;

  while (cursor && completedDatesSet.has(cursor)) {
    currentStreak += 1;
    cursor = getPreviousDateKey(cursor);
  }

  // Longest streak across all recorded dates
  const sorted = Array.from(completedDatesSet).sort();
  let longestStreak = 0;
  let run = 0;
  let prev = null;

  for (const key of sorted) {
    if (prev && getPreviousDateKey(key) === prev) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prev = key;
  }

  return { currentStreak, longestStreak };
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        history: [],
        activeChallenge: null,
        seenIds: [],
      };
    }
    const parsed = JSON.parse(raw);
    return {
      history: Array.isArray(parsed.history) ? parsed.history : [],
      activeChallenge: parsed.activeChallenge || null,
      seenIds: Array.isArray(parsed.seenIds) ? parsed.seenIds : [],
    };
  } catch {
    return {
      history: [],
      activeChallenge: null,
      seenIds: [],
    };
  }
}

export function useProgress() {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const markSeen = useCallback((activityId) => {
    setState((prev) => {
      const nextSeen = [...prev.seenIds.filter((id) => id !== activityId), activityId].slice(-60);
      return { ...prev, seenIds: nextSeen };
    });
  }, []);

  const acceptChallenge = useCallback((activity) => {
    setState((prev) => ({
      ...prev,
      activeChallenge: {
        ...activity,
        acceptedAt: new Date().toISOString(),
        dateKey: getLocalDateKey(),
      },
    }));
  }, []);

  const clearActiveChallenge = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activeChallenge: null,
    }));
  }, []);

  const completeChallenge = useCallback((activity) => {
    const now = new Date();
    const entry = {
      uid: `${activity.id}-${now.getTime()}`,
      id: activity.id,
      headline: activity.headline,
      mission: activity.mission,
      category: activity.category,
      difficulty: activity.difficulty,
      keywords: activity.keywords,
      estimatedMinutes: activity.estimatedMinutes,
      completedAt: now.toISOString(),
      dateKey: getLocalDateKey(now),
    };

    setState((prev) => ({
      ...prev,
      history: [entry, ...prev.history],
      activeChallenge:
        prev.activeChallenge && prev.activeChallenge.id === activity.id
          ? null
          : prev.activeChallenge,
    }));

    return entry;
  }, []);

  const resetProgress = useCallback(() => {
    setState({
      history: [],
      activeChallenge: null,
      seenIds: [],
    });
  }, []);

  const completedDatesSet = useMemo(() => {
    return new Set(state.history.map((item) => item.dateKey));
  }, [state.history]);

  const { currentStreak, longestStreak } = useMemo(
    () => computeStreaks(completedDatesSet),
    [completedDatesSet]
  );

  const todayCompletedCount = useMemo(() => {
    const today = getLocalDateKey();
    return state.history.filter((item) => item.dateKey === today).length;
  }, [state.history]);

  const achievements = useMemo(() => {
    const total = state.history.length;
    const categoriesDone = new Set(state.history.map((h) => h.category)).size;
    const boldCount = state.history.filter((h) => h.difficulty === 'bold').length;

    return [
      {
        id: 'first-crack',
        title: 'First Crack',
        desc: 'Complete your first challenge',
        unlocked: total >= 1,
        progress: `${Math.min(total, 1)}/1`,
      },
      {
        id: 'three-day-spark',
        title: 'Three-Day Spark',
        desc: 'Maintain a 3-day streak',
        unlocked: longestStreak >= 3,
        progress: `${Math.min(longestStreak, 3)}/3`,
      },
      {
        id: 'bold-move',
        title: 'Bold Move',
        desc: 'Complete a Bold difficulty challenge',
        unlocked: boldCount >= 1,
        progress: `${Math.min(boldCount, 1)}/1`,
      },
      {
        id: 'seven-day-breaker',
        title: 'Loop Breaker',
        desc: 'Reach a 7-day consecutive streak',
        unlocked: longestStreak >= 7,
        progress: `${Math.min(longestStreak, 7)}/7`,
      },
      {
        id: 'tenfold',
        title: 'Tenfold Action',
        desc: 'Complete 10 total challenges',
        unlocked: total >= 10,
        progress: `${Math.min(total, 10)}/10`,
      },
      {
        id: 'renaissance',
        title: 'Full Spectrum',
        desc: 'Complete challenges in all 8 categories',
        unlocked: categoriesDone >= 8,
        progress: `${categoriesDone}/8`,
      },
    ];
  }, [state.history, longestStreak]);

  // Rolling 35-day calendar grid (5 weeks) ending today
  const calendarDays = useMemo(() => {
    const days = [];
    const today = new Date();
    for (let i = 34; i >= 0; i -= 1) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = getLocalDateKey(d);
      const count = state.history.filter((item) => item.dateKey === key).length;
      days.push({
        dateKey: key,
        dayNum: d.getDate(),
        monthShort: d.toLocaleDateString('en-US', { month: 'short' }),
        isToday: i === 0,
        count,
      });
    }
    return days;
  }, [state.history]);

  return {
    history: state.history,
    activeChallenge: state.activeChallenge,
    seenIds: state.seenIds,
    totalCompleted: state.history.length,
    currentStreak,
    longestStreak,
    todayCompletedCount,
    achievements,
    calendarDays,
    markSeen,
    acceptChallenge,
    clearActiveChallenge,
    completeChallenge,
    resetProgress,
  };
}
