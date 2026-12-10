import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Calendar, Check, Flame, RotateCcw, Trophy, X } from 'lucide-react';

export default function ProgressDrawer({
  isOpen,
  onClose,
  currentStreak,
  longestStreak,
  totalCompleted,
  history,
  calendarDays,
  achievements,
  onResetProgress,
}) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
          />

          {/* Slide-over Panel */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Your progress"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#0C0C0F] border-l border-white/[0.08] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-6 border-b border-white/[0.08]">
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-lime-electric mb-1">
                  LOCAL TRACKER
                </p>
                <h2 className="font-display text-xl font-semibold tracking-tight text-ink-primary">
                  YOUR PROGRESS
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close progress drawer"
                className="p-2 rounded-full text-ink-muted hover:text-ink-primary hover:bg-white/[0.06] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
              {/* Key Metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-white/[0.025] border border-white/[0.06]">
                  <span className="flex items-center gap-1 font-mono text-[10px] tracking-[0.14em] uppercase text-ink-muted mb-2">
                    <Flame className="w-3 h-3 text-lime-electric" />
                    STREAK
                  </span>
                  <p className="font-display text-3xl font-bold text-ink-primary">
                    {currentStreak}
                    <span className="text-xs font-mono font-normal text-ink-muted ml-1">d</span>
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.025] border border-white/[0.06]">
                  <span className="flex items-center gap-1 font-mono text-[10px] tracking-[0.14em] uppercase text-ink-muted mb-2">
                    <Check className="w-3 h-3 text-lime-electric" />
                    DONE
                  </span>
                  <p className="font-display text-3xl font-bold text-ink-primary">
                    {totalCompleted}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.025] border border-white/[0.06]">
                  <span className="flex items-center gap-1 font-mono text-[10px] tracking-[0.14em] uppercase text-ink-muted mb-2">
                    <Trophy className="w-3 h-3 text-lime-electric" />
                    BEST
                  </span>
                  <p className="font-display text-3xl font-bold text-ink-primary">
                    {longestStreak}
                    <span className="text-xs font-mono font-normal text-ink-muted ml-1">d</span>
                  </p>
                </div>
              </div>

              {/* 35-Day Calendar Grid */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase text-ink-muted">
                    <Calendar className="w-3.5 h-3.5" />
                    LAST 35 DAYS
                  </span>
                  <span className="font-mono text-[10px] text-ink-faint">
                    LIT = LOOP BROKEN
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-1.5 p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                  {calendarDays.map((day) => {
                    const active = day.count > 0;
                    return (
                      <div
                        key={day.dateKey}
                        title={`${day.monthShort} ${day.dayNum}: ${day.count} completed`}
                        className={`aspect-square rounded-md flex items-center justify-center font-mono text-[10px] transition-colors ${
                          active
                            ? 'bg-lime-electric text-obsidian font-semibold'
                            : day.isToday
                              ? 'bg-white/[0.06] text-ink-primary ring-1 ring-lime-electric/50'
                              : 'bg-white/[0.03] text-ink-faint'
                        }`}
                      >
                        {day.dayNum}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Achievements */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase text-ink-muted">
                    <Award className="w-3.5 h-3.5" />
                    MILESTONES
                  </span>
                  <span className="font-mono text-[10px] text-lime-electric">
                    {achievements.filter((a) => a.unlocked).length}/{achievements.length} UNLOCKED
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {achievements.map((item) => (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-xl border transition-colors ${
                        item.unlocked
                          ? 'bg-lime-electric/[0.07] border-lime-electric/35'
                          : 'bg-white/[0.015] border-white/[0.06] opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span
                          className={`font-display text-xs font-semibold ${
                            item.unlocked ? 'text-lime-electric' : 'text-ink-primary'
                          }`}
                        >
                          {item.title}
                        </span>
                        <span className="font-mono text-[10px] text-ink-muted">
                          {item.progress}
                        </span>
                      </div>
                      <p className="font-sans text-[11px] text-ink-muted leading-snug">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* History */}
              <div>
                <span className="block font-mono text-[11px] tracking-[0.18em] uppercase text-ink-muted mb-3">
                  COMPLETED HISTORY
                </span>

                {history.length === 0 ? (
                  <div className="p-6 rounded-xl border border-dashed border-white/[0.1] text-center">
                    <p className="font-sans text-sm text-ink-muted">
                      No challenges completed yet.
                    </p>
                    <p className="font-mono text-[11px] text-ink-faint mt-1">
                      Accept your first action to start your streak.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2.5">
                    {history.slice(0, 25).map((entry) => (
                      <li
                        key={entry.uid}
                        className="p-4 rounded-xl bg-white/[0.025] border border-white/[0.06]"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-lime-electric">
                            {entry.category} · {entry.difficulty}
                          </span>
                          <span className="font-mono text-[10px] text-ink-faint">
                            {new Date(entry.completedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        <p className="font-display text-sm font-semibold text-ink-primary mb-1">
                          {entry.headline}
                        </p>
                        <p className="font-sans text-xs text-ink-muted leading-relaxed">
                          {entry.mission}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-white/[0.08] flex items-center justify-between">
              <span className="font-mono text-[10px] text-ink-faint">
                SAVED LOCALLY ON THIS DEVICE
              </span>

              {history.length > 0 && (
                <div>
                  {confirmReset ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetProgress();
                          setConfirmReset(false);
                        }}
                        className="font-mono text-[10px] uppercase tracking-wider text-red-400 hover:text-red-300"
                      >
                        CONFIRM RESET
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="font-mono text-[10px] uppercase tracking-wider text-ink-muted hover:text-ink-primary"
                      >
                        CANCEL
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-faint hover:text-ink-muted transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      RESET
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
