import React from 'react';
import { Flame, Volume2, VolumeX } from 'lucide-react';

export default function Navbar({
  onGoHome,
  onOpenAbout,
  onOpenProgress,
  currentStreak,
  hasActiveChallenge,
  onViewActive,
  soundEnabled,
  onToggleSound,
}) {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-5 sm:px-10 py-5 sm:py-7 pointer-events-none">
      <button
        type="button"
        onClick={onGoHome}
        className="pointer-events-auto group flex items-center gap-2 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-lime-electric rounded-sm"
        aria-label="Return to Break The Loop homepage"
      >
        <span className="font-display text-sm sm:text-base font-bold tracking-[0.14em] uppercase text-ink-primary transition-colors group-hover:text-white">
          BREAK THE LOOP<span className="text-lime-electric">.</span>
        </span>
      </button>

      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto flex items-center gap-3.5 sm:gap-5 font-mono text-[11px] sm:text-xs tracking-[0.16em] uppercase"
      >
        {hasActiveChallenge && (
          <button
            type="button"
            onClick={onViewActive}
            className="hidden sm:inline-flex items-center gap-2 text-lime-electric hover:text-white transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-lime-electric animate-pulse" />
            ACTIVE MISSION
          </button>
        )}

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          title={soundEnabled ? 'Sound On' : 'Sound Off'}
          className="p-1.5 rounded-full text-ink-muted hover:text-lime-electric transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-lime-electric"
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 opacity-55" />}
        </button>

        <button
          type="button"
          onClick={onOpenAbout}
          className="text-ink-muted hover:text-ink-primary transition-colors focus:outline-none focus-visible:text-lime-electric"
        >
          ABOUT
        </button>

        <span className="text-white/15 select-none" aria-hidden="true">
          |
        </span>

        <button
          type="button"
          onClick={onOpenProgress}
          className="inline-flex items-center gap-2 text-ink-muted hover:text-ink-primary transition-colors focus:outline-none focus-visible:text-lime-electric"
        >
          <span>YOUR PROGRESS</span>
          {currentStreak > 0 && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-lime-electric/12 text-lime-electric text-[10px] font-medium tracking-normal">
              <Flame className="w-2.5 h-2.5 fill-current" />
              {currentStreak}
            </span>
          )}
        </button>
      </nav>
    </header>
  );
}
