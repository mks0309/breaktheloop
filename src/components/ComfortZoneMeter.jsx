import React from 'react';
import { DIFFICULTIES } from '../data/activities';

/**
 * Comfort Zone Meter — sleek 3-segment visual indicator & optional interactive selector.
 */
export default function ComfortZoneMeter({
  difficulty = 'moderate',
  onChange,
  interactive = false,
  compact = false,
}) {
  const activeObj = DIFFICULTIES.find((d) => d.id === difficulty) || DIFFICULTIES[1];
  const level = activeObj.level;

  if (!interactive) {
    return (
      <div
        className="inline-flex items-center gap-2.5"
        aria-label={`Comfort zone intensity: ${activeObj.label}`}
      >
        <div className="flex items-end gap-1 h-3.5">
          {[1, 2, 3].map((step) => {
            const filled = step <= level;
            const heights = ['h-1.5', 'h-2.5', 'h-3.5'];
            return (
              <span
                key={step}
                className={`w-1.5 rounded-[1px] transition-all duration-300 ${heights[step - 1]} ${
                  filled ? 'bg-lime-electric' : 'bg-white/15'
                }`}
              />
            );
          })}
        </div>
        <span className="font-mono text-xs tracking-[0.14em] uppercase text-ink-primary">
          {activeObj.label}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        role="radiogroup"
        aria-label="Comfort zone difficulty"
        className="inline-flex items-center gap-1 p-1 rounded-full bg-white/[0.03] border border-white/[0.08] backdrop-blur-md"
      >
        {DIFFICULTIES.map((item) => {
          const isSelected = item.id === difficulty;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(item.id)}
              className={`px-3 sm:px-3.5 py-1.5 rounded-full font-mono text-[10px] sm:text-[11px] tracking-[0.14em] uppercase transition-all duration-200 flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-lime-electric text-obsidian font-semibold'
                  : 'text-ink-muted hover:text-ink-primary'
              }`}
            >
              <span className="flex items-end gap-[2px] h-2.5" aria-hidden="true">
                {[1, 2, 3].map((bar) => (
                  <span
                    key={bar}
                    className={`w-[2.5px] rounded-[0.5px] ${
                      bar === 1 ? 'h-1' : bar === 2 ? 'h-1.5' : 'h-2.5'
                    } ${
                      bar <= item.level
                        ? isSelected
                          ? 'bg-obsidian'
                          : 'bg-lime-electric/70'
                        : isSelected
                          ? 'bg-obsidian/25'
                          : 'bg-white/15'
                    }`}
                  />
                ))}
              </span>
              {item.label}
            </button>
          );
        })}
      </div>
      {!compact && (
        <p className="font-sans text-[11px] text-ink-muted tracking-wide text-center">
          {activeObj.shortDesc}
        </p>
      )}
    </div>
  );
}
