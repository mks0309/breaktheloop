import React, { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';

const DIMENSIONS = [
  'Physical',
  'Mental',
  'Social',
  'Creative',
  'Courage',
  'Discipline',
  'Exploration',
  'Learning',
];

/**
 * Minimalist 8-axis Swiss SVG Comfort-Zone Fingerprint radar
 * with automatic Blind-Spot detection.
 */
export default function ComfortRadar({ history = [], onChallengeBlindSpot }) {
  const { counts, maxVal, blindSpot } = useMemo(() => {
    const map = Object.fromEntries(DIMENSIONS.map((d) => [d, 0]));
    for (const item of history) {
      if (item.category && map[item.category] !== undefined) {
        map[item.category] += 1;
      }
    }
    const vals = Object.values(map);
    const max = Math.max(3, ...vals);

    // Find lowest-count dimension
    let minCat = DIMENSIONS[0];
    let minCount = Infinity;
    for (const dim of DIMENSIONS) {
      if (map[dim] < minCount) {
        minCount = map[dim];
        minCat = dim;
      }
    }

    return { counts: map, maxVal: max, blindSpot: { category: minCat, count: minCount } };
  }, [history]);

  const cx = 130;
  const cy = 122;
  const radius = 78;

  const getPoint = (idx, ratio) => {
    const angle = (Math.PI * 2 * idx) / DIMENSIONS.length - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * radius * ratio,
      y: cy + Math.sin(angle) * radius * ratio,
    };
  };

  const polygonPoints = DIMENSIONS.map((dim, idx) => {
    // Baseline minimum radius (0.14) so even 0-completion state forms a crisp Swiss seed
    const ratio = counts[dim] > 0 ? 0.22 + (counts[dim] / maxVal) * 0.78 : 0.14;
    const pt = getPoint(idx, ratio);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  return (
    <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
      <div className="flex items-center justify-between mb-2">
        <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-ink-muted">
          COMFORT-ZONE FINGERPRINT
        </span>
        <span className="font-mono text-[10px] text-ink-faint">8 AXES</span>
      </div>

      <svg
        viewBox="0 0 260 244"
        className="w-full max-w-[260px] mx-auto overflow-visible"
        role="img"
        aria-label="8-axis comfort zone completion radar"
      >
        {/* Concentric Guide Rings */}
        {[0.33, 0.66, 1].map((ring) => (
          <polygon
            key={ring}
            points={DIMENSIONS.map((_, i) => {
              const p = getPoint(i, ring);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(' ')}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="1"
          />
        ))}

        {/* Radial Axes */}
        {DIMENSIONS.map((_, idx) => {
          const end = getPoint(idx, 1);
          return (
            <line
              key={idx}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
          );
        })}

        {/* User Fingerprint Polygon */}
        <polygon
          points={polygonPoints}
          fill="rgb(var(--accent-rgb) / 0.14)"
          stroke="var(--accent)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />

        {/* Data Nodes + Labels */}
        {DIMENSIONS.map((dim, idx) => {
          const ratio = counts[dim] > 0 ? 0.22 + (counts[dim] / maxVal) * 0.78 : 0.14;
          const pt = getPoint(idx, ratio);
          const lbl = getPoint(idx, 1.24);
          const isBlind = dim === blindSpot.category;

          return (
            <g key={dim}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={counts[dim] > 0 ? 3 : 2}
                fill={counts[dim] > 0 ? 'var(--accent)' : 'rgba(255,255,255,0.28)'}
              />
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="font-mono uppercase"
                style={{
                  fontSize: '8.5px',
                  letterSpacing: '0.08em',
                  fill: isBlind ? 'var(--accent)' : '#7A7A84',
                }}
              >
                {dim.slice(0, 4)}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Blind-Spot Action Bar */}
      <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[9px] tracking-[0.16em] uppercase text-ink-faint">
            MOST UNTOUCHED EDGE
          </p>
          <p className="font-display text-xs font-semibold text-ink-primary uppercase">
            {blindSpot.category}{' '}
            <span className="font-mono text-[10px] font-normal text-ink-muted">
              ({blindSpot.count} done)
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChallengeBlindSpot(blindSpot.category)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-lime-electric/12 text-lime-electric hover:bg-lime-electric hover:text-obsidian font-mono text-[10px] font-semibold tracking-[0.12em] uppercase transition-colors"
        >
          <span>STRETCH IT</span>
          <ArrowUpRight className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
