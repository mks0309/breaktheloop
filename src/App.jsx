import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarCheck, Shuffle, SlidersHorizontal, Sparkles } from 'lucide-react';
import FloatingWords from './components/FloatingWords';
import AmbientStage from './components/AmbientStage';
import ClickShockwave from './components/ClickShockwave';
import EntranceCurtain from './components/EntranceCurtain';
import Navbar from './components/Navbar';
import ComfortZoneMeter from './components/ComfortZoneMeter';
import ChallengeReveal from './components/ChallengeReveal';
import ProgressDrawer from './components/ProgressDrawer';
import AboutModal from './components/AboutModal';
import StudioCursor from './components/StudioCursor';
import MagneticButton from './components/MagneticButton';
import {
  CATEGORIES,
  ENERGY_STATES,
  TIME_WINDOWS,
  getActivityById,
  getCircadianContext,
  getDailyOfficialChallenge,
  getNextDifficulty,
  pickActivity,
  pickActivityByWord,
  pickTinyActivity,
} from './data/activities';
import { getDailyQuote } from './data/quotes';
import { STUDIO_ACCENTS, useProgress } from './hooks/useProgress';
import {
  playAccept,
  playChaosSequence,
  playComplete,
  playEmerge,
  playMicroClick,
} from './utils/sound';
import { downloadStoryCard } from './utils/storyCard';
import { downloadLoopReceipt } from './utils/loopReceipt';

function getDayOfYearMeta(date = new Date()) {
  const year = date.getFullYear();
  const start = new Date(year, 0, 0);
  const diff = date - start;
  const day = Math.floor(diff / (1000 * 60 * 60 * 24));
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  return { day, total: isLeap ? 366 : 365, year };
}

export default function App() {
  const [phase, setPhase] = useState('idle');
  const [difficulty, setDifficulty] = useState('moderate');
  const [category, setCategory] = useState('Random');
  const [timeWindow, setTimeWindow] = useState('any');
  const [energyState, setEnergyState] = useState('any');
  const [showFilters, setShowFilters] = useState(false);

  const [currentActivity, setCurrentActivity] = useState(null);
  const [completedJustNow, setCompletedJustNow] = useState(false);

  const [isProgressOpen, setIsProgressOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [shockwave, setShockwave] = useState(null);

  const timersRef = useRef([]);
  const dailyQuote = useMemo(() => getDailyQuote(), []);
  const yearMeta = useMemo(() => getDayOfYearMeta(), []);
  const circadian = useMemo(() => getCircadianContext(), []);

  const progress = useProgress();
  const { soundEnabled, accentId } = progress;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const showToast = useCallback((message) => {
    setToast(message);
    const id = setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
    timersRef.current.push(id);
  }, []);

  // Open direct "?dare=<id>" links from friends automatically
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const dareId = params.get('dare');
    if (!dareId) return;

    const found = getActivityById(dareId);
    if (!found) return;

    setCurrentActivity({ ...found, isDaredByFriend: true });
    setCompletedJustNow(false);
    setPhase('emerging');

    const t = setTimeout(() => {
      setPhase('revealed');
    }, 1050);
    timersRef.current.push(t);

    // Clean URL so refreshing doesn't re-trigger the dare screen
    try {
      window.history.replaceState({}, '', window.location.pathname);
    } catch {
      // Ignore history errors
    }
  }, []);

  const fireShockwave = useCallback((origin) => {
    const x =
      typeof origin?.x === 'number' && origin.x > 0
        ? origin.x
        : typeof window !== 'undefined'
          ? window.innerWidth / 2
          : 0;
    const y =
      typeof origin?.y === 'number' && origin.y > 0
        ? origin.y
        : typeof window !== 'undefined'
          ? window.innerHeight / 2
          : 0;
    const id = Date.now() + Math.random();
    setShockwave({ x, y, id });
    const t = setTimeout(() => {
      setShockwave((prev) => (prev && prev.id === id ? null : prev));
    }, 780);
    timersRef.current.push(t);
  }, []);

  const triggerChallengeSequence = useCallback(
    ({
      overrideCategory,
      overrideDifficulty,
      overrideTime,
      overrideEnergy,
      seededWord,
      origin,
      surprise = false,
      dailyOfficial = false,
    } = {}) => {
      clearTimers();
      fireShockwave(origin);

      const excludeIds = [
        ...progress.seenIds,
        ...(currentActivity ? [currentActivity.id] : []),
      ];

      let chosen;
      if (dailyOfficial) {
        chosen = getDailyOfficialChallenge();
      } else if (seededWord) {
        chosen = pickActivityByWord(seededWord, {
          excludeIds,
          customActivities: progress.customActivities,
        });
      } else {
        chosen = pickActivity({
          category: overrideCategory ?? category,
          difficulty: overrideDifficulty ?? difficulty,
          timeWindow: overrideTime ?? timeWindow,
          energyState: overrideEnergy ?? energyState,
          excludeIds,
          customActivities: progress.customActivities,
          surprise,
        });
      }

      progress.markSeen(chosen.id);
      setCurrentActivity(chosen);
      setCompletedJustNow(false);
      setPhase('chaos');
      playChaosSequence(soundEnabled);

      const t1 = setTimeout(() => {
        setPhase('emerging');
        playEmerge(soundEnabled);
      }, 1350);

      const t2 = setTimeout(() => {
        setPhase('revealed');
      }, 2350);

      timersRef.current.push(t1, t2);
    },
    [category, difficulty, timeWindow, energyState, currentActivity, progress, clearTimers, fireShockwave, soundEnabled]
  );

  const handleGoHome = useCallback(() => {
    clearTimers();
    playMicroClick(soundEnabled);
    setPhase('idle');
    setCompletedJustNow(false);
  }, [clearTimers, soundEnabled]);

  const handleViewActive = useCallback(() => {
    if (!progress.activeChallenge) return;
    clearTimers();
    playMicroClick(soundEnabled);
    setCurrentActivity(progress.activeChallenge);
    setCompletedJustNow(false);
    setPhase('revealed');
  }, [progress.activeChallenge, clearTimers, soundEnabled]);

  const handleAccept = useCallback(() => {
    if (!currentActivity) return;
    progress.acceptChallenge(currentActivity);
    playAccept(soundEnabled);
    showToast("You're in. Go break the loop.");
  }, [currentActivity, progress, showToast, soundEnabled]);

  const handleComplete = useCallback(
    (reflection = '', shiftTag = '') => {
      if (!currentActivity) return;
      progress.completeChallenge(currentActivity, reflection, shiftTag);
      setCompletedJustNow(true);
      playComplete(soundEnabled);
      showToast('Challenge completed! Streak updated.');
    },
    [currentActivity, progress, showToast, soundEnabled]
  );

  const handleMakeHarder = useCallback(() => {
    const currentDiff = currentActivity?.difficulty || difficulty;
    const upgraded = getNextDifficulty(currentDiff);
    setDifficulty(upgraded);
    setEnergyState('any');
    triggerChallengeSequence({
      overrideDifficulty: upgraded,
      overrideCategory: category,
      overrideTime: timeWindow,
      overrideEnergy: 'any',
      surprise: false,
    });
  }, [currentActivity, difficulty, category, timeWindow, triggerChallengeSequence]);

  const handleShrinkIt = useCallback(() => {
    const excludeIds = [
      ...progress.seenIds,
      ...(currentActivity ? [currentActivity.id] : []),
    ];
    const tiny = pickTinyActivity({
      category: currentActivity?.category || category,
      excludeIds,
      customActivities: progress.customActivities,
    });
    if (!tiny) return;
    clearTimers();
    progress.markSeen(tiny.id);
    setCurrentActivity(tiny);
    setCompletedJustNow(false);
    playEmerge(soundEnabled);
    showToast(`Shrunk to ${tiny.estimatedMinutes} min.`);
  }, [currentActivity, category, progress, clearTimers, soundEnabled, showToast]);

  const handleChallengeBlindSpot = useCallback(
    (blindCategory) => {
      setIsProgressOpen(false);
      setCategory(blindCategory);
      setEnergyState('any');
      triggerChallengeSequence({
        overrideCategory: blindCategory,
        overrideDifficulty: difficulty,
        overrideTime: timeWindow,
        overrideEnergy: 'any',
        surprise: false,
      });
    },
    [difficulty, timeWindow, triggerChallengeSequence]
  );

  const handleDareFriend = useCallback(async () => {
    if (!currentActivity || currentActivity.isCustom) return;
    playMicroClick(soundEnabled);
    const dareUrl = `${window.location.origin}${window.location.pathname}?dare=${encodeURIComponent(currentActivity.id)}`;
    const dareText = `I dare you to BREAK THE LOOP today — "${currentActivity.headline}"\n${dareUrl}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'I Dare You — BREAK THE LOOP',
          text: `I dare you to try today's comfort-zone challenge: "${currentActivity.headline}"`,
          url: dareUrl,
        });
        showToast('Dare sent.');
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }

    try {
      await navigator.clipboard.writeText(dareText);
      showToast('Dare link copied — send it to a friend.');
    } catch {
      showToast('Could not copy dare link.');
    }
  }, [currentActivity, soundEnabled, showToast]);

  const handleShare = useCallback(async () => {
    if (!currentActivity) return;
    const shareText = `BREAK THE LOOP — Today's Challenge (${currentActivity.category} · ${currentActivity.difficulty.toUpperCase()})\n\n"${currentActivity.headline}"\n${currentActivity.mission}\n\nStop thinking. Start doing.`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'BREAK THE LOOP — Today’s Challenge',
          text: shareText,
          url: window.location.href,
        });
        showToast('Challenge shared.');
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }

    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Challenge copied to clipboard.');
    } catch {
      showToast('Copy failed — select text manually.');
    }
  }, [currentActivity, showToast]);

  const handleDownloadPoster = useCallback(async () => {
    if (!currentActivity) return;
    playMicroClick(soundEnabled);
    const ok = await downloadStoryCard(currentActivity, {
      completed: completedJustNow,
      streak: progress.currentStreak,
    });
    showToast(ok ? 'Story poster PNG saved.' : 'Could not generate poster.');
  }, [currentActivity, completedJustNow, progress.currentStreak, showToast, soundEnabled]);

  const handleDownloadReceipt = useCallback(async () => {
    playMicroClick(soundEnabled);
    const ok = await downloadLoopReceipt({
      history: progress.history,
      currentStreak: progress.currentStreak,
      longestStreak: progress.longestStreak,
      totalCompleted: progress.totalCompleted,
    });
    showToast(ok ? 'Loop Receipt PNG saved.' : 'Could not generate receipt.');
  }, [progress.history, progress.currentStreak, progress.longestStreak, progress.totalCompleted, showToast, soundEnabled]);

  const isCurrentAccepted =
    Boolean(currentActivity) &&
    Boolean(progress.activeChallenge) &&
    progress.activeChallenge.id === currentActivity.id;

  // Keyboard-First Shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey) {
        return;
      }

      if (e.key === 'Escape') {
        if (isProgressOpen) setIsProgressOpen(false);
        else if (isAboutOpen) setIsAboutOpen(false);
        else if (phase === 'revealed') handleGoHome();
        return;
      }

      if (isProgressOpen || isAboutOpen) return;

      if (phase === 'idle' && e.code === 'Space') {
        e.preventDefault();
        triggerChallengeSequence({ surprise: false });
      } else if (phase === 'revealed' && !completedJustNow) {
        const lower = e.key.toLowerCase();
        if (lower === 'a' && !isCurrentAccepted) {
          handleAccept();
        } else if (lower === 'r') {
          triggerChallengeSequence({ surprise: false });
        } else if (lower === 'h' && !isCurrentAccepted) {
          handleMakeHarder();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phase,
    isProgressOpen,
    isAboutOpen,
    isCurrentAccepted,
    completedJustNow,
    handleGoHome,
    handleAccept,
    handleMakeHarder,
    triggerChallengeSequence,
  ]);

  const activeTimeLabel = TIME_WINDOWS.find((t) => t.id === timeWindow)?.label || 'ANY TIME';
  const activeEnergyLabel = ENERGY_STATES.find((e) => e.id === energyState)?.label || 'ANY STATE';
  const hasCustomFilter =
    showFilters ||
    category !== 'Random' ||
    difficulty !== 'moderate' ||
    timeWindow !== 'any' ||
    energyState !== 'any';

  return (
    <div className="relative min-h-[100dvh] bg-obsidian text-ink-primary overflow-hidden">
      {/* 0.8s Session Entrance Curtain */}
      <EntranceCurtain />

      {/* Desktop Studio Cursor */}
      <StudioCursor />

      {/* Signature Playable Floating Kinetic Words Layer */}
      <FloatingWords
        phase={phase}
        onSelectWord={(word, origin) => triggerChallengeSequence({ seededWord: word, origin })}
      />

      {/* Click-Origin Radial Shockwave */}
      <ClickShockwave shockwave={shockwave} />

      {/* Atmospheric Vignette + Architectural Swiss Framing + 1px Year Line + Lazy Spotlight + Grain */}
      <div className="ambient-vignette" aria-hidden="true" />
      <AmbientStage />
      <div className="noise-overlay" aria-hidden="true" />

      {/* Minimalist Top Navigation */}
      <Navbar
        onGoHome={handleGoHome}
        onOpenAbout={() => {
          playMicroClick(soundEnabled);
          setIsAboutOpen(true);
        }}
        onOpenProgress={() => {
          playMicroClick(soundEnabled);
          setIsProgressOpen(true);
        }}
        currentStreak={progress.currentStreak}
        hasActiveChallenge={Boolean(progress.activeChallenge)}
        onViewActive={handleViewActive}
        soundEnabled={soundEnabled}
        onToggleSound={() => {
          const next = !soundEnabled;
          progress.toggleSound();
          if (next) playMicroClick(true);
          showToast(next ? 'Sound on.' : 'Sound muted.');
        }}
      />

      {/* Main Interactive Stage */}
      <main className="relative z-20 min-h-[100dvh] flex flex-col pointer-events-none">
        <AnimatePresence mode="wait">
          {/* ==================== IDLE HOMEPAGE ==================== */}
          {phase === 'idle' && (
            <motion.section
              key="hero-idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.96, filter: 'blur(6px)' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 flex flex-col items-center justify-center px-5 sm:px-14 pt-24 pb-28 text-center"
            >
              {/* Subtle Circadian Temporal Stamp */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 mb-5 font-mono text-[10px] tracking-[0.24em] uppercase text-ink-faint"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-lime-electric/80" />
                <span>{circadian.label}</span>
              </motion.div>

              {/* Masked Editorial Line-by-Line Hero Reveal */}
              <h1 className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-[4.35rem] font-bold tracking-tightest leading-[1.05] max-w-4xl text-ink-primary">
                <span className="block overflow-hidden pb-1">
                  <motion.span
                    initial={{ y: '108%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="block"
                  >
                    YOU DON&apos;T NEED ANOTHER PLAN.
                  </motion.span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <motion.span
                    initial={{ y: '108%' }}
                    animate={{ y: '0%' }}
                    transition={{ delay: 0.12, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="block text-ink-primary/90"
                  >
                    YOU NEED TO DO SOMETHING
                    <span className="text-lime-electric">.</span>
                  </motion.span>
                </span>
              </h1>

              {/* Supporting Copy */}
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.26, duration: 0.6 }}
                className="mt-5 sm:mt-6 font-sans text-sm sm:text-base text-ink-muted tracking-wide"
              >
                Stop thinking. Start doing.
              </motion.p>

              {/* Main Central CTA with Magnetic Pull + Hover Sheen */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.34, duration: 0.6 }}
                className="pointer-events-auto mt-9 sm:mt-11 flex flex-col items-center gap-4"
              >
                <MagneticButton
                  type="button"
                  onClick={(e) =>
                    triggerChallengeSequence({
                      surprise: false,
                      origin: { x: e.clientX, y: e.clientY },
                    })
                  }
                  className="cta-sheen group relative inline-flex items-center justify-center gap-3 px-8 sm:px-11 py-4 sm:py-5 rounded-full bg-lime-electric text-obsidian font-display text-sm sm:text-base font-bold tracking-[0.14em] uppercase hover:bg-white active:scale-[0.98] shadow-[0_0_50px_rgb(var(--accent-rgb)/0.22)] hover:shadow-[0_0_68px_rgb(var(--accent-rgb)/0.38)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-obsidian"
                >
                  <span>WHAT WILL YOU DO TODAY?</span>
                </MagneticButton>

                {/* Minimal Secondary Controls: Surprise Me · Daily Official · Tune */}
                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-1">
                  <button
                    type="button"
                    onClick={(e) =>
                      triggerChallengeSequence({
                        surprise: true,
                        origin: { x: e.clientX, y: e.clientY },
                      })
                    }
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.16em] uppercase text-ink-muted hover:text-lime-electric transition-colors"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    SURPRISE ME
                  </button>

                  <span className="text-white/15 select-none" aria-hidden="true">
                    ·
                  </span>

                  <button
                    type="button"
                    onClick={(e) =>
                      triggerChallengeSequence({
                        dailyOfficial: true,
                        origin: { x: e.clientX, y: e.clientY },
                      })
                    }
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.16em] uppercase text-ink-muted hover:text-lime-electric transition-colors"
                  >
                    <CalendarCheck className="w-3.5 h-3.5" />
                    DAILY OFFICIAL
                  </button>

                  <span className="text-white/15 select-none" aria-hidden="true">
                    ·
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      playMicroClick(soundEnabled);
                      setShowFilters((prev) => !prev);
                    }}
                    aria-expanded={showFilters}
                    className={`inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.16em] uppercase transition-colors ${
                      hasCustomFilter
                        ? 'text-lime-electric'
                        : 'text-ink-muted hover:text-ink-primary'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>
                      {energyState !== 'any'
                        ? activeEnergyLabel
                        : difficulty.toUpperCase()}{' '}
                      / {category.toUpperCase()}
                      {timeWindow !== 'any' ? ` / ${activeTimeLabel}` : ''}
                    </span>
                  </button>
                </div>
              </motion.div>

              {/* Expandable Minimalist Current-State + Difficulty + Time + Category Controls */}
              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-auto overflow-hidden w-full max-w-xl mt-6"
                  >
                    <div className="p-5 rounded-2xl bg-[#0D0D11]/88 border border-white/[0.08] backdrop-blur-md space-y-5">
                      {/* Current State Selector */}
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-ink-faint mb-2.5">
                          HOW DO YOU FEEL RIGHT NOW?
                        </p>
                        <div className="flex flex-wrap justify-center gap-1.5">
                          {ENERGY_STATES.map((st) => {
                            const active = st.id === energyState;
                            return (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => {
                                  playMicroClick(soundEnabled);
                                  setEnergyState(st.id);
                                }}
                                className={`px-3 py-1.5 rounded-full font-mono text-[10px] sm:text-[11px] tracking-[0.12em] uppercase transition-all ${
                                  active
                                    ? 'bg-lime-electric text-obsidian font-semibold'
                                    : 'bg-white/[0.03] text-ink-muted hover:text-ink-primary hover:bg-white/[0.08]'
                                }`}
                              >
                                {st.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-ink-faint mb-2.5">
                          COMFORT ZONE METER
                        </p>
                        <ComfortZoneMeter
                          difficulty={difficulty}
                          onChange={(val) => {
                            playMicroClick(soundEnabled);
                            setEnergyState('any');
                            setDifficulty(val);
                          }}
                          interactive
                        />
                      </div>

                      <div>
                        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-ink-faint mb-2.5">
                          TIME AVAILABLE
                        </p>
                        <div className="flex flex-wrap justify-center gap-1.5">
                          {TIME_WINDOWS.map((tw) => {
                            const active = tw.id === timeWindow;
                            return (
                              <button
                                key={tw.id}
                                type="button"
                                onClick={() => {
                                  playMicroClick(soundEnabled);
                                  setTimeWindow(tw.id);
                                }}
                                className={`px-3 py-1.5 rounded-full font-mono text-[10px] sm:text-[11px] tracking-[0.12em] uppercase transition-all ${
                                  active
                                    ? 'bg-lime-electric text-obsidian font-semibold'
                                    : 'bg-white/[0.03] text-ink-muted hover:text-ink-primary hover:bg-white/[0.08]'
                                }`}
                              >
                                {tw.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-ink-faint mb-2.5">
                          CATEGORY
                        </p>
                        <div className="flex flex-wrap justify-center gap-1.5">
                          {CATEGORIES.map((cat) => {
                            const active = cat === category;
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                  playMicroClick(soundEnabled);
                                  setCategory(cat);
                                }}
                                className={`px-3 py-1.5 rounded-full font-mono text-[10px] sm:text-[11px] tracking-[0.12em] uppercase transition-all ${
                                  active
                                    ? 'bg-ink-primary text-obsidian font-semibold'
                                    : 'bg-white/[0.03] text-ink-muted hover:text-ink-primary hover:bg-white/[0.08]'
                                }`}
                              >
                                {cat}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          )}

          {/* ==================== PHASE 1: CHAOS ==================== */}
          {phase === 'chaos' && (
            <motion.section
              key="phase-chaos"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex-1 flex flex-col items-center justify-center px-6 text-center pointer-events-none"
              aria-live="polite"
            >
              <motion.div
                animate={{ scale: [0.95, 1.05, 0.98], opacity: [0.65, 1, 0.7] }}
                transition={{ duration: 0.65, repeat: Infinity }}
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-obsidian/70 border border-lime-electric/40 backdrop-blur-md"
              >
                <Sparkles className="w-3.5 h-3.5 text-lime-electric animate-spin" />
                <span className="font-mono text-xs tracking-[0.24em] uppercase text-lime-electric">
                  BREAKING THE LOOP
                </span>
              </motion.div>
            </motion.section>
          )}

          {/* ==================== PHASE 2: CONSTELLATION KEYWORD MORPH ==================== */}
          {phase === 'emerging' && currentActivity && (
            <motion.section
              key="phase-emerging"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -24, filter: 'blur(4px)' }}
              transition={{ duration: 0.35 }}
              className="relative flex-1 flex flex-col items-center justify-center px-6 text-center pointer-events-none"
              aria-live="polite"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 600 80"
                className="w-full max-w-2xl h-10 mb-3 overflow-visible"
              >
                <motion.line
                  x1="60"
                  y1="40"
                  x2="540"
                  y2="40"
                  stroke="var(--accent)"
                  strokeOpacity="0.4"
                  strokeWidth="1"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                />
                {currentActivity.keywords.map((_, i) => {
                  const total = Math.max(1, currentActivity.keywords.length - 1);
                  const cx = 60 + (480 / total) * i;
                  return (
                    <motion.circle
                      key={i}
                      cx={cx}
                      cy="40"
                      r="3.5"
                      fill="var(--accent)"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        delay: i * 0.12 + 0.1,
                        type: 'spring',
                        stiffness: 400,
                        damping: 20,
                      }}
                    />
                  );
                })}
              </svg>

              <div className="flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-7 gap-y-3 max-w-4xl">
                {currentActivity.keywords.map((word, idx) => (
                  <React.Fragment key={`${word}-${idx}`}>
                    <motion.span
                      initial={{ opacity: 0, scale: 0.65, y: 24, filter: 'blur(8px)' }}
                      animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
                      transition={{
                        delay: idx * 0.14,
                        type: 'spring',
                        stiffness: 260,
                        damping: 22,
                      }}
                      className={`font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight uppercase ${
                        idx === 0 ? 'text-lime-electric' : 'text-ink-primary'
                      }`}
                    >
                      {word}
                    </motion.span>
                    {idx < currentActivity.keywords.length - 1 && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 0.4, scale: 1 }}
                        transition={{ delay: idx * 0.14 + 0.08 }}
                        className="font-display text-2xl sm:text-4xl font-light text-lime-electric"
                      >
                        +
                      </motion.span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </motion.section>
          )}

          {/* ==================== PHASE 3: ACTIVITY REVEAL ==================== */}
          {phase === 'revealed' && currentActivity && (
            <div className="pointer-events-auto">
              <ChallengeReveal
                key={`reveal-${currentActivity.id}`}
                activity={currentActivity}
                isAccepted={isCurrentAccepted}
                isCompletedJustNow={completedJustNow}
                onAccept={handleAccept}
                onComplete={handleComplete}
                onNotToday={() => triggerChallengeSequence({ surprise: false })}
                onMakeHarder={handleMakeHarder}
                onShrinkIt={handleShrinkIt}
                onShare={handleShare}
                onDareFriend={handleDareFriend}
                onDownloadPoster={handleDownloadPoster}
                onBackHome={handleGoHome}
              />
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Minimalist Fixed Bottom Bar */}
      <AnimatePresence>
        {phase === 'idle' && (
          <motion.footer
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.35 }}
            className="fixed bottom-0 left-0 right-0 z-20 px-5 sm:px-14 py-5 sm:py-6 flex flex-col sm:flex-row items-center justify-between gap-2.5 pointer-events-none"
          >
            <div className="flex items-center gap-3">
              <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-ink-faint">
                ONE DAY. ONE ACTION. A DIFFERENT YOU.
              </p>
              <span className="hidden lg:inline text-white/15" aria-hidden="true">
                ·
              </span>
              <span className="hidden lg:inline font-mono text-[10px] tracking-[0.18em] uppercase text-ink-faint tabular-nums">
                DAY {String(yearMeta.day).padStart(3, '0')} / {yearMeta.total}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <p className="font-sans text-[11px] sm:text-xs text-ink-muted/80 italic text-center sm:text-right max-w-sm truncate">
                “{dailyQuote}”
              </p>

              {/* 3-Dot Studio Accent Swatch */}
              <div
                role="radiogroup"
                aria-label="Accent color"
                className="pointer-events-auto flex items-center gap-1.5 pl-3 border-l border-white/[0.08]"
              >
                {STUDIO_ACCENTS.map((swatch) => {
                  const active = swatch.id === accentId;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      aria-label={swatch.label}
                      title={swatch.label}
                      onClick={() => {
                        progress.setAccentId(swatch.id);
                        playMicroClick(soundEnabled);
                      }}
                      className={`w-2.5 h-2.5 rounded-full transition-transform duration-200 ${
                        active
                          ? 'scale-125 ring-2 ring-white/40 ring-offset-2 ring-offset-obsidian'
                          : 'opacity-45 hover:opacity-90'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>
            </div>
          </motion.footer>
        )}
      </AnimatePresence>

      {/* Progress Drawer */}
      <ProgressDrawer
        isOpen={isProgressOpen}
        onClose={() => setIsProgressOpen(false)}
        currentStreak={progress.currentStreak}
        longestStreak={progress.longestStreak}
        graceShields={progress.graceShields}
        shieldActive={progress.shieldActive}
        totalCompleted={progress.totalCompleted}
        history={progress.history}
        calendarDays={progress.calendarDays}
        achievements={progress.achievements}
        customActivities={progress.customActivities}
        onAddCustomActivity={(payload) => {
          progress.addCustomActivity(payload);
          playMicroClick(soundEnabled);
          showToast('Custom dare added to your pool.');
        }}
        onDeleteCustomActivity={(id) => {
          progress.deleteCustomActivity(id);
          showToast('Custom dare removed.');
        }}
        onChallengeBlindSpot={handleChallengeBlindSpot}
        onDownloadReceipt={handleDownloadReceipt}
        onExportProgress={() => {
          progress.exportProgressJson();
          showToast('Progress backup downloaded.');
        }}
        onImportProgress={(jsonText) => {
          const res = progress.importProgressJson(jsonText);
          showToast(res.ok ? 'Progress imported.' : res.error);
        }}
        onResetProgress={() => {
          progress.resetProgress();
          showToast('Progress cleared.');
        }}
      />

      {/* About Modal */}
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />

      {/* Minimalist Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            className="fixed bottom-7 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#15151A] border border-lime-electric/40 text-ink-primary font-mono text-xs tracking-[0.12em] shadow-2xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
