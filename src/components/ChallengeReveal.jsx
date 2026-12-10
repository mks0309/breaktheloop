import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Clock,
  Download,
  Flame,
  Maximize2,
  Minimize2,
  RefreshCw,
  Send,
  Share2,
  Sparkles,
  Tag,
  TrendingUp,
  ArrowLeft,
  CalendarCheck,
  Waves,
} from 'lucide-react';
import ComfortZoneMeter from './ComfortZoneMeter';
import ScrambleText from './ScrambleText';
import { startAmbientBed, stopAmbientBed } from '../utils/sound';

const DEFAULT_TITLE = 'BREAK THE LOOP. — Daily Comfort Zone Breaker';
const HOLD_MS = 620;
const IGNITION_SECONDS = 120;
const SWIPE_THRESHOLD = 85;
const SHIFT_TAGS = ['HARD TO START', 'GLAD I DID IT', 'ELECTRIC'];
const AMBIENT_MODES = [
  { id: 'off', label: 'SILENCE' },
  { id: 'brown', label: 'BROWN NOISE' },
  { id: 'rain', label: 'SOFT RAIN' },
];

export default function ChallengeReveal({
  activity,
  isAccepted,
  isCompletedJustNow,
  onAccept,
  onComplete,
  onNotToday,
  onMakeHarder,
  onShrinkIt,
  onShare,
  onDareFriend,
  onDownloadPoster,
  onBackHome,
}) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [reflection, setReflection] = useState('');
  const [shiftTag, setShiftTag] = useState('');
  const [zenMode, setZenMode] = useState(false);
  const [ambientMode, setAmbientMode] = useState('off');

  const [ignitionRemaining, setIgnitionRemaining] = useState(null);
  const [ignitionCrossed, setIgnitionCrossed] = useState(false);

  const [holdPct, setHoldPct] = useState(0);
  const holdRafRef = useRef(null);
  const holdStartRef = useRef(0);
  const holdLockedRef = useRef(false);

  const [swipeX, setSwipeX] = useState(0);
  const touchStartRef = useRef(null);

  useEffect(() => {
    setElapsedSec(0);
    setReflection('');
    setShiftTag('');
    setZenMode(false);
    setAmbientMode('off');
    stopAmbientBed();
    setIgnitionRemaining(null);
    setIgnitionCrossed(false);
    setHoldPct(0);
  }, [activity?.id]);

  useEffect(() => {
    if (!zenMode) {
      stopAmbientBed();
      setAmbientMode('off');
    }
    return () => stopAmbientBed();
  }, [zenMode]);

  useEffect(() => {
    if (!isAccepted || isCompletedJustNow) {
      setZenMode(false);
      return undefined;
    }
    const interval = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      setIgnitionRemaining((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          setIgnitionCrossed(true);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isAccepted, isCompletedJustNow]);

  // Live browser tab timer while a mission is active
  useEffect(() => {
    if (!isAccepted || isCompletedJustNow) {
      document.title = DEFAULT_TITLE;
      return undefined;
    }
    const fmt = (sec) => {
      const mins = Math.floor(sec / 60);
      const rem = sec % 60;
      return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    };
    document.title =
      ignitionRemaining !== null
        ? `⚡ ${fmt(ignitionRemaining)} · IGNITION`
        : `▶ ${fmt(elapsedSec)} · BREAK THE LOOP.`;
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [isAccepted, isCompletedJustNow, elapsedSec, ignitionRemaining]);

  useEffect(() => {
    return () => {
      if (holdRafRef.current) cancelAnimationFrame(holdRafRef.current);
      stopAmbientBed();
      document.title = DEFAULT_TITLE;
    };
  }, []);

  if (!activity) return null;

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleAmbientChange = (modeId) => {
    setAmbientMode(modeId);
    if (modeId === 'off') stopAmbientBed();
    else startAmbientBed(modeId);
  };

  const startHold = () => {
    holdLockedRef.current = false;
    holdStartRef.current = performance.now();

    const step = (now) => {
      const pct = Math.min(100, ((now - holdStartRef.current) / HOLD_MS) * 100);
      setHoldPct(pct);
      if (pct >= 100) {
        holdLockedRef.current = true;
        setHoldPct(0);
        onAccept();
        return;
      }
      holdRafRef.current = requestAnimationFrame(step);
    };
    holdRafRef.current = requestAnimationFrame(step);
  };

  const endHold = (triggerQuickClick = false) => {
    if (holdRafRef.current) {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    const elapsed = performance.now() - holdStartRef.current;
    setHoldPct(0);
    if (triggerQuickClick && !holdLockedRef.current && elapsed < 260) {
      onAccept();
    }
  };

  const canSwipe = !isAccepted && !isCompletedJustNow && !zenMode;

  const handleTouchStart = (e) => {
    if (!canSwipe || !e.touches?.[0]) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      horizontal: false,
    };
  };

  const handleTouchMove = (e) => {
    if (!canSwipe || !touchStartRef.current || !e.touches?.[0]) return;
    const dx = e.touches[0].clientX - touchStartRef.current.x;
    const dy = e.touches[0].clientY - touchStartRef.current.y;
    if (!touchStartRef.current.horizontal) {
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        touchStartRef.current.horizontal = true;
      } else if (Math.abs(dy) > 12) {
        touchStartRef.current = null;
        return;
      }
    }
    if (touchStartRef.current?.horizontal) {
      setSwipeX(Math.max(-140, Math.min(140, dx)));
    }
  };

  const handleTouchEnd = () => {
    if (!canSwipe) {
      setSwipeX(0);
      touchStartRef.current = null;
      return;
    }
    if (swipeX > SWIPE_THRESHOLD) {
      onAccept();
    } else if (swipeX < -SWIPE_THRESHOLD) {
      onNotToday();
    }
    setSwipeX(0);
    touchStartRef.current = null;
  };

  const isMaxDifficulty = activity.difficulty === 'bold';
  const canShrink = Boolean(onShrinkIt) && (activity.estimatedMinutes > 10 || activity.difficulty !== 'easy');

  // Full-Screen Distraction-Free Zen Active Mission View (+ 2:00 Ignition + Procedural Ambient Bed)
  if (zenMode && isAccepted && !isCompletedJustNow) {
    const isIgniting = ignitionRemaining !== null;
    const ignitionProgress = isIgniting
      ? ((IGNITION_SECONDS - ignitionRemaining) / IGNITION_SECONDS) * 100
      : 100;

    return (
      <motion.section
        key={`zen-${activity.id}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 z-40 bg-obsidian flex flex-col items-center justify-center px-6 sm:px-10 text-center"
      >
        <button
          type="button"
          onClick={() => setZenMode(false)}
          className="fixed top-7 right-6 sm:right-10 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase text-ink-muted hover:text-ink-primary transition-colors"
        >
          <Minimize2 className="w-3.5 h-3.5" />
          EXIT FOCUS
        </button>

        {/* Procedural Ambient Focus Bed Switcher */}
        <div className="fixed top-7 left-6 sm:left-10 flex items-center gap-1.5">
          <Waves className="w-3.5 h-3.5 text-ink-faint mr-1 hidden sm:block" />
          {AMBIENT_MODES.map((m) => {
            const active = ambientMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleAmbientChange(m.id)}
                className={`px-2.5 py-1 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                  active
                    ? 'bg-lime-electric text-obsidian font-semibold'
                    : 'text-ink-faint hover:text-ink-primary'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="max-w-2xl w-full space-y-6">
          <div className="inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.22em] uppercase text-lime-electric">
            <span className="w-2 h-2 rounded-full bg-lime-electric animate-pulse" />
            {isIgniting
              ? '2-MINUTE IGNITION — JUST CROSS THE THRESHOLD'
              : ignitionCrossed
                ? 'INERTIA BROKEN · KEEP GOING'
                : `ACTIVE MISSION · ${activity.category}`}
          </div>

          <div>
            <div className="font-mono text-6xl sm:text-8xl font-light tracking-tight text-ink-primary tabular-nums">
              {isIgniting ? formatTimer(ignitionRemaining) : formatTimer(elapsedSec)}
            </div>

            {isIgniting && (
              <div className="max-w-xs mx-auto mt-4 h-[2px] bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-lime-electric transition-all duration-1000 ease-linear"
                  style={{ width: `${ignitionProgress}%` }}
                />
              </div>
            )}
          </div>

          <p className="font-sans text-lg sm:text-2xl font-light leading-relaxed text-ink-primary/90">
            {activity.mission}
          </p>

          {!isIgniting && !ignitionCrossed && (
            <div>
              <button
                type="button"
                onClick={() => setIgnitionRemaining(IGNITION_SECONDS)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 text-ink-muted hover:text-lime-electric hover:border-lime-electric/50 font-mono text-[11px] tracking-[0.15em] uppercase transition-colors"
              >
                <Flame className="w-3.5 h-3.5" />
                START 2:00 IGNITION
              </button>
            </div>
          )}

          {/* Before-vs-After Shift Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {SHIFT_TAGS.map((tag) => {
              const active = shiftTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setShiftTag(active ? '' : tag)}
                  className={`px-3 py-1 rounded-full font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                    active
                      ? 'bg-lime-electric/15 text-lime-electric border border-lime-electric/50'
                      : 'border border-white/10 text-ink-faint hover:text-ink-muted'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          <div className="max-w-md mx-auto">
            <input
              type="text"
              maxLength={180}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="Optional 1-line reflection when done..."
              className="w-full text-center bg-transparent border-b border-white/[0.12] pb-2.5 text-sm text-ink-primary placeholder:text-ink-faint focus:outline-none focus:border-lime-electric transition-colors"
            />
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setZenMode(false);
                onComplete(reflection, shiftTag);
              }}
              className="cta-sheen inline-flex items-center justify-center gap-2.5 px-9 py-4 rounded-full bg-lime-electric text-obsidian font-mono text-xs sm:text-sm font-semibold tracking-[0.18em] uppercase hover:bg-white transition-all active:scale-[0.98]"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              MARK AS COMPLETED
            </button>
          </div>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      key={activity.id}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      style={
        swipeX !== 0
          ? {
              transform: `translate3d(${swipeX * 0.42}px, 0, 0) rotate(${swipeX * 0.022}deg)`,
              transition: 'none',
            }
          : { transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)' }
      }
      className="relative z-20 w-full max-w-3xl mx-auto px-5 sm:px-8 py-24 sm:py-28 flex flex-col justify-center min-h-[100dvh]"
    >
      {/* Subtle Mobile Swipe Direction Indicator */}
      {Math.abs(swipeX) > 28 && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full font-mono text-[11px] font-semibold tracking-[0.18em] uppercase border ${
            swipeX > 0
              ? 'bg-lime-electric text-obsidian border-lime-electric'
              : 'bg-obsidian/90 text-ink-muted border-white/20'
          }`}
        >
          {swipeX > 0 ? "I'M IN →" : '← NOT TODAY'}
        </div>
      )}
      {/* Kinetic Completion Ring Pulse */}
      <AnimatePresence>
        {isCompletedJustNow && (
          <motion.div
            initial={{ scale: 0.4, opacity: 0.55 }}
            animate={{ scale: 2.4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden="true"
            className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full border-2 border-lime-electric z-10"
          />
        )}
      </AnimatePresence>

      {/* Top micro-bar: Back + Emergent Keywords */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-7 sm:mb-9">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.16em] uppercase text-ink-muted hover:text-ink-primary transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          BACK
        </button>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-lime-electric">
          {activity.keywords.map((kw, idx) => (
            <React.Fragment key={`${kw}-${idx}`}>
              <span>{kw}</span>
              {idx < activity.keywords.length - 1 && <span className="text-white/25">+</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Eyebrow */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <span className="w-6 h-[1px] bg-lime-electric" />
        <span className="font-mono text-[11px] sm:text-xs tracking-[0.22em] uppercase text-ink-muted">
          {isCompletedJustNow
            ? 'LOOP BROKEN'
            : isAccepted
              ? 'MISSION ACCEPTED'
              : activity.isDaredByFriend
                ? "YOU'VE BEEN DARED TO BREAK THE LOOP"
                : activity.isDailyOfficial
                  ? "TODAY'S OFFICIAL CHALLENGE"
                  : "TODAY'S CHALLENGE"}
        </span>
        {activity.isDailyOfficial && !isCompletedJustNow && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-lime-electric/12 text-lime-electric font-mono text-[10px] tracking-[0.14em] uppercase">
            <CalendarCheck className="w-3 h-3" />
            GLOBAL DAILY
          </span>
        )}
        {activity.seededWord && !isCompletedJustNow && (
          <span className="px-2 py-0.5 rounded-full bg-lime-electric/12 text-lime-electric font-mono text-[10px] tracking-[0.14em] uppercase">
            FROM: {activity.seededWord}
          </span>
        )}
        {activity.isCustom && (
          <span className="px-2 py-0.5 rounded-full bg-white/[0.06] text-ink-muted font-mono text-[10px] tracking-[0.14em] uppercase">
            CUSTOM DARE
          </span>
        )}
      </div>

      {/* Main Editorial Headline with Split-Flap Character Lock */}
      <motion.h1
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.06, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="font-display text-3xl sm:text-5xl md:text-[3.5rem] font-bold tracking-tightest leading-[1.04] text-ink-primary mb-7 sm:mb-8"
      >
        “<ScrambleText text={activity.headline} duration={300} />”
      </motion.h1>

      {/* Mission Statement */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16, duration: 0.5 }}
        className="mb-7 sm:mb-8"
      >
        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-ink-faint mb-2.5">
          YOUR MISSION
        </p>
        <p className="font-sans text-lg sm:text-2xl font-light leading-relaxed text-ink-primary/95">
          {activity.mission}
        </p>
      </motion.div>

      {/* Why This Matters */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.24, duration: 0.5 }}
        className="pl-4 border-l border-lime-electric/45 mb-8 sm:mb-10"
      >
        <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-lime-electric/80 mb-1">
          WHY THIS MATTERS
        </p>
        <p className="font-sans text-sm sm:text-base text-ink-muted leading-relaxed">
          {activity.whyItMatters}
        </p>
      </motion.div>

      {/* Metadata Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.45 }}
        className="grid grid-cols-3 gap-4 py-5 border-y border-white/[0.08] mb-9 sm:mb-10"
      >
        <div>
          <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-ink-faint mb-1.5">
            <Clock className="w-3 h-3" />
            EST. TIME
          </span>
          <span className="font-mono text-xs sm:text-sm text-ink-primary">
            {activity.estimatedMinutes} MIN
          </span>
        </div>

        <div>
          <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-ink-faint mb-1.5">
            <Tag className="w-3 h-3" />
            CATEGORY
          </span>
          <span className="font-mono text-xs sm:text-sm uppercase text-ink-primary">
            {activity.category}
          </span>
        </div>

        <div>
          <span className="block font-mono text-[10px] tracking-[0.16em] uppercase text-ink-faint mb-1.5">
            COMFORT ZONE
          </span>
          <ComfortZoneMeter difficulty={activity.difficulty} />
        </div>
      </motion.div>

      {/* Action Area */}
      <AnimatePresence mode="wait">
        {isCompletedJustNow ? (
          <motion.div
            key="completed-banner"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 p-6 rounded-xl bg-lime-electric/[0.08] border border-lime-electric/35"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-full bg-lime-electric text-obsidian flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-ink-primary">
                  Challenge logged. Loop broken.
                </p>
                <p className="font-sans text-sm text-ink-muted mt-0.5">
                  Save your poster card, dare a friend to try this exact mission, or pull another.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onNotToday}
                className="px-4 py-2.5 rounded-full bg-lime-electric text-obsidian font-mono text-xs font-semibold tracking-[0.14em] uppercase hover:bg-white transition-colors"
              >
                ANOTHER ONE
              </button>
              <button
                type="button"
                onClick={onDareFriend}
                aria-label="Send dare link to a friend"
                title="Dare a Friend (Copy Link)"
                className="p-2.5 rounded-full border border-white/15 text-ink-primary hover:border-lime-electric hover:text-lime-electric transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onDownloadPoster}
                aria-label="Download challenge poster PNG"
                title="Save Story Card (PNG)"
                className="p-2.5 rounded-full border border-white/15 text-ink-primary hover:border-lime-electric hover:text-lime-electric transition-colors"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onShare}
                aria-label="Share completed challenge"
                title="Share Challenge"
                className="p-2.5 rounded-full border border-white/15 text-ink-primary hover:border-lime-electric hover:text-lime-electric transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ) : isAccepted ? (
          <motion.div
            key="accepted-state"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <div className="p-5 rounded-xl bg-white/[0.03] border border-lime-electric/35 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-electric opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-lime-electric" />
                  </span>
                  <div>
                    <p className="font-mono text-xs tracking-[0.16em] uppercase text-lime-electric">
                      YOU’RE IN — GO DO IT
                    </p>
                    <p className="font-sans text-xs text-ink-muted mt-0.5">
                      Active session timer:{' '}
                      <span className="font-mono text-ink-primary tabular-nums">
                        {formatTimer(elapsedSec)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setZenMode(true)}
                    title="Enter distraction-free Zen Focus, 2:00 Ignition & ambient sound"
                    className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full border border-white/15 text-ink-muted hover:text-ink-primary hover:border-white/40 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>ZEN</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onComplete(reflection, shiftTag)}
                    className="cta-sheen inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-lime-electric text-obsidian font-mono text-xs font-semibold tracking-[0.15em] uppercase hover:bg-white transition-all active:scale-[0.98]"
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    MARK AS COMPLETED
                  </button>
                </div>
              </div>

              {/* Before-vs-After Shift Tags + Optional 1-Line Reflection */}
              <div className="pt-3 border-t border-white/[0.07] space-y-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {SHIFT_TAGS.map((tag) => {
                    const active = shiftTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setShiftTag(active ? '' : tag)}
                        className={`px-2.5 py-1 rounded-full font-mono text-[10px] tracking-[0.12em] uppercase transition-colors ${
                          active
                            ? 'bg-lime-electric/15 text-lime-electric border border-lime-electric/50'
                            : 'border border-white/10 text-ink-faint hover:text-ink-muted'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>

                <label htmlFor="reflection-input" className="sr-only">
                  One-line reflection (optional)
                </label>
                <input
                  id="reflection-input"
                  type="text"
                  maxLength={180}
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="Optional 1-line reflection: How did it feel? What shifted?"
                  className="w-full bg-transparent text-sm text-ink-primary placeholder:text-ink-faint focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onNotToday}
                className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.15em] uppercase text-ink-muted hover:text-ink-primary transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                SWAP CHALLENGE
              </button>

              <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                {!activity.isCustom && (
                  <button
                    type="button"
                    onClick={onDareFriend}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.15em] uppercase text-ink-muted hover:text-lime-electric transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    DARE A FRIEND
                  </button>
                )}

                <button
                  type="button"
                  onClick={onDownloadPoster}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.15em] uppercase text-ink-muted hover:text-lime-electric transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  POSTER
                </button>

                <button
                  type="button"
                  onClick={onShare}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.15em] uppercase text-ink-muted hover:text-lime-electric transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  SHARE
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="decision-buttons"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-5"
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onPointerDown={startHold}
                onPointerUp={() => endHold(true)}
                onPointerLeave={() => endHold(false)}
                onPointerCancel={() => endHold(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onAccept();
                  }
                }}
                title="Tap or hold to lock in your pact"
                className="cta-sheen relative overflow-hidden group inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-lime-electric text-obsidian font-mono text-xs sm:text-sm font-semibold tracking-[0.16em] uppercase hover:bg-white transition-all duration-200 active:scale-[0.98]"
              >
                {holdPct > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 bg-white/60 pointer-events-none"
                    style={{ width: `${holdPct}%` }}
                  />
                )}
                <Sparkles className="relative z-10 w-4 h-4" />
                <span className="relative z-10">
                  {holdPct > 12 ? 'LOCKING PACT…' : "I'M IN"}
                </span>
                <ArrowUpRight className="relative z-10 w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={onNotToday}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full border border-white/15 text-ink-primary font-mono text-xs tracking-[0.15em] uppercase hover:border-white/40 hover:bg-white/[0.04] transition-all active:scale-[0.98]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>NOT TODAY</span>
              </button>

              <button
                type="button"
                onClick={onMakeHarder}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full border border-white/15 text-ink-muted font-mono text-xs tracking-[0.15em] uppercase hover:border-lime-electric/60 hover:text-lime-electric transition-all active:scale-[0.98]"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>{isMaxDifficulty ? 'ANOTHER BOLD ONE' : 'MAKE IT HARDER'}</span>
              </button>

              {canShrink && (
                <button
                  type="button"
                  onClick={onShrinkIt}
                  title="Swap to a 5–10 minute easy action in this category"
                  className="inline-flex items-center justify-center gap-2 px-5 py-4 rounded-full border border-white/15 text-ink-muted font-mono text-xs tracking-[0.15em] uppercase hover:border-white/40 hover:text-ink-primary transition-all active:scale-[0.98]"
                >
                  <ArrowDownRight className="w-3.5 h-3.5" />
                  <span>SHRINK IT</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="hidden sm:inline font-mono text-[10px] tracking-[0.14em] uppercase text-ink-faint">
                HOLD OR PRESS [A] ACCEPT · [R] SWAP · [H] HARDER
              </span>
              <span className="sm:hidden font-mono text-[10px] tracking-[0.14em] uppercase text-ink-faint">
                SWIPE RIGHT TO ACCEPT · LEFT TO SKIP
              </span>

              <div className="flex flex-wrap items-center gap-4 sm:gap-5 ml-auto">
                {!activity.isCustom && (
                  <button
                    type="button"
                    onClick={onDareFriend}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.15em] uppercase text-ink-muted hover:text-lime-electric transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    DARE A FRIEND
                  </button>
                )}

                <button
                  type="button"
                  onClick={onDownloadPoster}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.15em] uppercase text-ink-muted hover:text-lime-electric transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  POSTER
                </button>

                <button
                  type="button"
                  onClick={onShare}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.15em] uppercase text-ink-muted hover:text-lime-electric transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  SHARE
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
