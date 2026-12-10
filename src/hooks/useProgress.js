import { useState, useEffect, useCallback, useMemo } from 'react';

const STORAGE_KEY = 'break_the_loop_progress_v1';

export const STUDIO_ACCENTS = [
  { id: 'lime', label: 'Electric Lime', hex: '#C8FF00', rgb: '200 255 0' },
  { id: 'orange', label: 'Swiss Orange', hex: '#FF4D00', rgb: '255 77 0' },
  { id: 'white', label: 'Pure White', hex: '#F4F4F0', rgb: '244 244 240' },
];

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
    return { currentStreak: 0, longestStreak: 0, graceShields: 0, shieldActive: false };
  }

  const today = getLocalDateKey();
  const yesterday = getPreviousDateKey(today);
  const twoDaysAgo = getPreviousDateKey(yesterday);

  // Calculate raw longest streak across all recorded dates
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

  // Earn 1 Grace Shield for every 7-day streak achieved (max 2 banked)
  const graceShields = Math.min(2, Math.floor(longestStreak / 7));

  // Walk backward from today (or yesterday, or 2 days ago if a Grace Shield protects a single gap)
  let currentStreak = 0;
  let shieldActive = false;
  let cursor = null;

  if (completedDatesSet.has(today)) {
    cursor = today;
  } else if (completedDatesSet.has(yesterday)) {
    cursor = yesterday;
  } else if (graceShields > 0 && completedDatesSet.has(twoDaysAgo)) {
    cursor = twoDaysAgo;
    shieldActive = true;
  }

  let remainingBridges = shieldActive ? Math.max(0, graceShields - 1) : graceShields;

  while (cursor) {
    if (completedDatesSet.has(cursor)) {
      currentStreak += 1;
      cursor = getPreviousDateKey(cursor);
    } else if (remainingBridges > 0 && completedDatesSet.has(getPreviousDateKey(cursor))) {
      remainingBridges -= 1;
      shieldActive = true;
      cursor = getPreviousDateKey(cursor);
    } else {
      break;
    }
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    graceShields,
    shieldActive,
  };
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        history: [],
        activeChallenge: null,
        seenIds: [],
        customActivities: [],
        soundEnabled: true,
        accentId: 'lime',
      };
    }
    const parsed = JSON.parse(raw);
    return {
      history: Array.isArray(parsed.history) ? parsed.history : [],
      activeChallenge: parsed.activeChallenge || null,
      seenIds: Array.isArray(parsed.seenIds) ? parsed.seenIds : [],
      customActivities: Array.isArray(parsed.customActivities) ? parsed.customActivities : [],
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      accentId: STUDIO_ACCENTS.some((a) => a.id === parsed.accentId) ? parsed.accentId : 'lime',
    };
  } catch {
    return {
      history: [],
      activeChallenge: null,
      seenIds: [],
      customActivities: [],
      soundEnabled: true,
      accentId: 'lime',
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

  // Apply active studio accent theme CSS variables
  useEffect(() => {
    const theme = STUDIO_ACCENTS.find((a) => a.id === state.accentId) || STUDIO_ACCENTS[0];
    document.documentElement.style.setProperty('--accent', theme.hex);
    document.documentElement.style.setProperty('--accent-rgb', theme.rgb);
  }, [state.accentId]);

  const setAccentId = useCallback((accentId) => {
    if (!STUDIO_ACCENTS.some((a) => a.id === accentId)) return;
    setState((prev) => ({ ...prev, accentId }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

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

  const completeChallenge = useCallback((activity, reflection = '', shiftTag = '') => {
    const now = new Date();
    const cleanedReflection = typeof reflection === 'string' ? reflection.trim().slice(0, 180) : '';
    const entry = {
      uid: `${activity.id}-${now.getTime()}`,
      id: activity.id,
      headline: activity.headline,
      mission: activity.mission,
      category: activity.category,
      difficulty: activity.difficulty,
      keywords: activity.keywords,
      estimatedMinutes: activity.estimatedMinutes,
      reflection: cleanedReflection,
      shiftTag: shiftTag || '',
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

  const addCustomActivity = useCallback(({ headline, mission, category, difficulty, estimatedMinutes }) => {
    const cleanMission = mission.trim();
    if (!cleanMission) return null;

    const cleanHeadline = (headline.trim() || 'PERSONAL DARE.').toUpperCase();
    const words = cleanHeadline
      .replace(/[^A-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length >= 3)
      .slice(0, 3);
    const keywords = words.length >= 2 ? words : ['CUSTOM', category.toUpperCase(), 'ACTION'];

    const item = {
      id: `custom-${Date.now()}`,
      category: category || 'Courage',
      difficulty: difficulty || 'moderate',
      keywords,
      headline: cleanHeadline.endsWith('.') ? cleanHeadline : `${cleanHeadline}.`,
      mission: cleanMission,
      estimatedMinutes: Math.min(60, Math.max(5, Number(estimatedMinutes) || 15)),
      whyItMatters: 'A personal comfort-zone edge you chose to confront deliberately.',
      isCustom: true,
    };

    setState((prev) => ({
      ...prev,
      customActivities: [item, ...prev.customActivities],
    }));

    return item;
  }, []);

  const deleteCustomActivity = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      customActivities: prev.customActivities.filter((a) => a.id !== id),
    }));
  }, []);

  const exportProgressJson = useCallback(() => {
    const payload = {
      app: 'BREAK THE LOOP',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        history: state.history,
        customActivities: state.customActivities,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `break-the-loop-backup-${getLocalDateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [state.history, state.customActivities]);

  const importProgressJson = useCallback((jsonText) => {
    try {
      const parsed = JSON.parse(jsonText);
      const data = parsed?.data || parsed;
      if (!Array.isArray(data?.history)) {
        return { ok: false, error: 'Invalid backup file format.' };
      }

      setState((prev) => {
        const existingUids = new Set(prev.history.map((h) => h.uid));
        const mergedHistory = [
          ...prev.history,
          ...data.history.filter((h) => h && h.uid && !existingUids.has(h.uid)),
        ].sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

        const existingCustomIds = new Set(prev.customActivities.map((c) => c.id));
        const incomingCustom = Array.isArray(data.customActivities) ? data.customActivities : [];
        const mergedCustom = [
          ...prev.customActivities,
          ...incomingCustom.filter((c) => c && c.id && !existingCustomIds.has(c.id)),
        ];

        return {
          ...prev,
          history: mergedHistory,
          customActivities: mergedCustom,
        };
      });

      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not read JSON file.' };
    }
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...prev,
      history: [],
      activeChallenge: null,
      seenIds: [],
    }));
  }, []);

  const completedDatesSet = useMemo(() => {
    return new Set(state.history.map((item) => item.dateKey));
  }, [state.history]);

  const { currentStreak, longestStreak, graceShields, shieldActive } = useMemo(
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
    customActivities: state.customActivities,
    soundEnabled: state.soundEnabled,
    accentId: state.accentId,
    totalCompleted: state.history.length,
    currentStreak,
    longestStreak,
    graceShields,
    shieldActive,
    todayCompletedCount,
    achievements,
    calendarDays,
    setAccentId,
    toggleSound,
    markSeen,
    acceptChallenge,
    clearActiveChallenge,
    completeChallenge,
    addCustomActivity,
    deleteCustomActivity,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  };
}
