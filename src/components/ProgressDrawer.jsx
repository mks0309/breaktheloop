import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  Calendar,
  Check,
  Download,
  Flame,
  Plus,
  Receipt,
  RotateCcw,
  Shield,
  Trash2,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import { CATEGORIES, DIFFICULTIES } from '../data/activities';
import ComfortRadar from './ComfortRadar';

const CUSTOM_CATEGORIES = CATEGORIES.filter((c) => c !== 'Random');

export default function ProgressDrawer({
  isOpen,
  onClose,
  currentStreak,
  longestStreak,
  graceShields = 0,
  shieldActive = false,
  totalCompleted,
  history,
  calendarDays,
  achievements,
  customActivities,
  onAddCustomActivity,
  onDeleteCustomActivity,
  onChallengeBlindSpot,
  onDownloadReceipt,
  onExportProgress,
  onImportProgress,
  onResetProgress,
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customHeadline, setCustomHeadline] = useState('');
  const [customMission, setCustomMission] = useState('');
  const [customCategory, setCustomCategory] = useState('Courage');
  const [customDifficulty, setCustomDifficulty] = useState('moderate');
  const [customMinutes, setCustomMinutes] = useState(15);

  const fileInputRef = useRef(null);

  const handleCreateCustom = (e) => {
    e.preventDefault();
    if (!customMission.trim()) return;
    onAddCustomActivity({
      headline: customHeadline,
      mission: customMission,
      category: customCategory,
      difficulty: customDifficulty,
      estimatedMinutes: customMinutes,
    });
    setCustomHeadline('');
    setCustomMission('');
    setShowCustomForm(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportProgress(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
          />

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

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onDownloadReceipt}
                  title="Download Loop Receipt (PNG)"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/[0.12] text-ink-muted hover:text-lime-electric hover:border-lime-electric/50 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors"
                >
                  <Receipt className="w-3 h-3" />
                  RECEIPT
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close progress drawer"
                  className="p-2 rounded-full text-ink-muted hover:text-ink-primary hover:bg-white/[0.06] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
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
                  {(shieldActive || graceShields > 0) && (
                    <span
                      title="1 Grace Shield earned per 7-day streak (max 2) — bridges a single missed day"
                      className="mt-1.5 inline-flex items-center gap-1 font-mono text-[9px] tracking-[0.12em] uppercase text-lime-electric/90"
                    >
                      <Shield className="w-2.5 h-2.5" />
                      {shieldActive ? 'SHIELD ACTIVE' : `${graceShields} SHIELD${graceShields > 1 ? 'S' : ''}`}
                    </span>
                  )}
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

              {/* 8-Axis Comfort-Zone Fingerprint Radar + Blind Spot */}
              <ComfortRadar history={history} onChallengeBlindSpot={onChallengeBlindSpot} />

              {/* 35-Day Calendar Grid */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase text-ink-muted">
                    <Calendar className="w-3.5 h-3.5" />
                    LAST 35 DAYS
                  </span>
                  <span className="font-mono text-[10px] text-ink-faint">LIT = LOOP BROKEN</span>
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
                        <span className="font-mono text-[10px] text-ink-muted">{item.progress}</span>
                      </div>
                      <p className="font-sans text-[11px] text-ink-muted leading-snug">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Custom Challenge Vault */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-ink-muted">
                    CUSTOM DARES ({customActivities.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCustomForm((prev) => !prev)}
                    className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.14em] uppercase text-lime-electric hover:text-white transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    {showCustomForm ? 'CLOSE' : 'ADD YOUR OWN'}
                  </button>
                </div>

                <AnimatePresence>
                  {showCustomForm && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      onSubmit={handleCreateCustom}
                      className="overflow-hidden mb-3"
                    >
                      <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.1] space-y-3">
                        <input
                          type="text"
                          value={customHeadline}
                          onChange={(e) => setCustomHeadline(e.target.value)}
                          placeholder="Short punchy title (e.g. CALL AN OLD MENTOR)"
                          maxLength={60}
                          className="w-full px-3 py-2 rounded-lg bg-obsidian border border-white/[0.1] text-xs font-mono uppercase text-ink-primary placeholder:text-ink-faint focus:outline-none focus:border-lime-electric"
                        />
                        <textarea
                          rows={2}
                          required
                          value={customMission}
                          onChange={(e) => setCustomMission(e.target.value)}
                          placeholder="Specific 5–60 min action you want added to your pool..."
                          maxLength={220}
                          className="w-full px-3 py-2 rounded-lg bg-obsidian border border-white/[0.1] text-xs text-ink-primary placeholder:text-ink-faint focus:outline-none focus:border-lime-electric resize-none"
                        />
                        <div className="grid grid-cols-3 gap-2">
                          <select
                            value={customCategory}
                            onChange={(e) => setCustomCategory(e.target.value)}
                            className="px-2 py-1.5 rounded-lg bg-obsidian border border-white/[0.1] text-[11px] font-mono text-ink-primary focus:outline-none focus:border-lime-electric"
                          >
                            {CUSTOM_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>

                          <select
                            value={customDifficulty}
                            onChange={(e) => setCustomDifficulty(e.target.value)}
                            className="px-2 py-1.5 rounded-lg bg-obsidian border border-white/[0.1] text-[11px] font-mono uppercase text-ink-primary focus:outline-none focus:border-lime-electric"
                          >
                            {DIFFICULTIES.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.label}
                              </option>
                            ))}
                          </select>

                          <input
                            type="number"
                            min={5}
                            max={60}
                            value={customMinutes}
                            onChange={(e) => setCustomMinutes(e.target.value)}
                            aria-label="Estimated minutes"
                            className="px-2 py-1.5 rounded-lg bg-obsidian border border-white/[0.1] text-[11px] font-mono text-ink-primary focus:outline-none focus:border-lime-electric"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full py-2 rounded-full bg-lime-electric text-obsidian font-mono text-[11px] font-semibold tracking-[0.15em] uppercase hover:bg-white transition-colors"
                        >
                          SAVE TO MY POOL
                        </button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                {customActivities.length > 0 && (
                  <ul className="space-y-2">
                    {customActivities.map((item) => (
                      <li
                        key={item.id}
                        className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] uppercase text-lime-electric">
                            {item.category} · {item.difficulty} · {item.estimatedMinutes}M
                          </p>
                          <p className="font-display text-xs font-semibold text-ink-primary truncate">
                            {item.headline}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteCustomActivity(item.id)}
                          aria-label={`Delete custom dare ${item.headline}`}
                          className="p-1 text-ink-faint hover:text-red-400 transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* History */}
              <div>
                <span className="block font-mono text-[11px] tracking-[0.18em] uppercase text-ink-muted mb-3">
                  COMPLETED HISTORY
                </span>

                {history.length === 0 ? (
                  <div className="p-6 rounded-xl border border-dashed border-white/[0.1] text-center">
                    <p className="font-sans text-sm text-ink-muted">No challenges completed yet.</p>
                    <p className="font-mono text-[11px] text-ink-faint mt-1">
                      Accept your first action to start your streak.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2.5">
                    {history.slice(0, 30).map((entry) => (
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
                        {(entry.shiftTag || entry.reflection) && (
                          <div className="mt-2.5 pt-2 border-t border-white/[0.06] space-y-1.5">
                            {entry.shiftTag && (
                              <span className="inline-block px-2 py-0.5 rounded-full bg-lime-electric/10 text-lime-electric font-mono text-[9px] tracking-[0.14em] uppercase">
                                {entry.shiftTag}
                              </span>
                            )}
                            {entry.reflection && (
                              <p className="font-sans text-xs italic text-ink-primary/80">
                                “{entry.reflection}”
                              </p>
                            )}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Footer: Backup / Restore / Reset */}
            <div className="px-6 py-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onExportProgress}
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted hover:text-lime-electric transition-colors"
                >
                  <Download className="w-3 h-3" />
                  EXPORT
                </button>
                <span className="text-white/15">·</span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted hover:text-lime-electric transition-colors"
                >
                  <Upload className="w-3 h-3" />
                  IMPORT
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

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
                        CONFIRM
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
