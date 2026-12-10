import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Clock,
  RefreshCw,
  Share2,
  Sparkles,
  Tag,
  TrendingUp,
  ArrowLeft,
} from 'lucide-react';
import ComfortZoneMeter from './ComfortZoneMeter';

export default function ChallengeReveal({
  activity,
  isAccepted,
  isCompletedJustNow,
  onAccept,
  onComplete,
  onNotToday,
  onMakeHarder,
  onShare,
  onBackHome,
}) {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    setElapsedSec(0);
  }, [activity?.id]);

  useEffect(() => {
    if (!isAccepted || isCompletedJustNow) return undefined;
    const interval = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isAccepted, isCompletedJustNow]);

  if (!activity) return null;

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const isMaxDifficulty = activity.difficulty === 'bold';

  return (
    <motion.section
      key={activity.id}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-20 w-full max-w-3xl mx-auto px-5 sm:px-8 py-24 sm:py-28 flex flex-col justify-center min-h-[100dvh]"
    >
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
            <React.Fragment key={kw}>
              <span>{kw}</span>
              {idx < activity.keywords.length - 1 && (
                <span className="text-white/25">+</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Eyebrow */}
      <div className="flex items-center gap-3 mb-4">
        <span className="w-6 h-[1px] bg-lime-electric" />
        <span className="font-mono text-[11px] sm:text-xs tracking-[0.22em] uppercase text-ink-muted">
          {isCompletedJustNow
            ? 'LOOP BROKEN'
            : isAccepted
              ? 'MISSION ACCEPTED'
              : "TODAY'S CHALLENGE"}
        </span>
      </div>

      {/* Main Editorial Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="font-display text-3xl sm:text-5xl md:text-[3.5rem] font-bold tracking-tightest leading-[1.04] text-ink-primary mb-7 sm:mb-8"
      >
        “{activity.headline}”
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
                  You chose action over autopilot. Come back tomorrow—or push once more.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onNotToday}
                className="px-4 py-2.5 rounded-full bg-lime-electric text-obsidian font-mono text-xs font-semibold tracking-[0.14em] uppercase hover:bg-white transition-colors"
              >
                ANOTHER ONE
              </button>
              <button
                type="button"
                onClick={onShare}
                aria-label="Share completed challenge"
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
            className="space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-xl bg-white/[0.03] border border-lime-electric/35">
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
                    Active session timer: <span className="font-mono text-ink-primary">{formatTimer(elapsedSec)}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onComplete}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-lime-electric text-obsidian font-mono text-xs font-semibold tracking-[0.15em] uppercase hover:bg-white transition-all active:scale-[0.98]"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                MARK AS COMPLETED
              </button>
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

              <button
                type="button"
                onClick={onShare}
                className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.15em] uppercase text-ink-muted hover:text-lime-electric transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                SHARE CHALLENGE
              </button>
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
                onClick={onAccept}
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-lime-electric text-obsidian font-mono text-xs sm:text-sm font-semibold tracking-[0.16em] uppercase hover:bg-white transition-all duration-200 active:scale-[0.98]"
              >
                <Sparkles className="w-4 h-4" />
                <span>I&apos;M IN</span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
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
            </div>

            <div className="flex items-center justify-end pt-1">
              <button
                type="button"
                onClick={onShare}
                className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.15em] uppercase text-ink-muted hover:text-lime-electric transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                SHARE CHALLENGE
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
