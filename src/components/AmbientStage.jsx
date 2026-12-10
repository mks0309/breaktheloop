import React, { useEffect, useRef, useMemo } from 'react';

function getYearProgressPct(date = new Date()) {
  const year = date.getFullYear();
  const start = new Date(year, 0, 1);
  const end = new Date(year + 1, 0, 1);
  const pct = ((date - start) / (end - start)) * 100;
  return Math.min(100, Math.max(0, pct));
}

/**
 * Architectural Swiss framing hairlines, corner registration crosshairs,
 * 1px living year-progress hairline at the top edge, and a lazy ambient cursor spotlight.
 */
export default function AmbientStage() {
  const glowRef = useRef(null);
  const yearPct = useMemo(() => getYearProgressPct(), []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const isFine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFine || reduced) return undefined;

    const glow = glowRef.current;
    if (!glow) return undefined;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx;
    let cy = ty;
    let rafId;

    const onMove = (e) => {
      tx = e.clientX;
      ty = e.clientY;
    };

    window.addEventListener('pointermove', onMove, { passive: true });

    const tick = () => {
      cx += (tx - cx) * 0.055;
      cy += (ty - cy) * 0.055;
      glow.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div aria-hidden="true" className="fixed inset-0 z-[2] pointer-events-none overflow-hidden">
      {/* 1px Living Year-Progress Hairline at top viewport edge */}
      <div className="fixed top-0 left-0 right-0 h-[1.5px] bg-white/[0.04] z-40">
        <div
          className="h-full bg-lime-electric/75 shadow-[0_0_8px_rgb(var(--accent-rgb)/0.6)] transition-all duration-700"
          style={{ width: `${yearPct.toFixed(2)}%` }}
        />
      </div>

      {/* Lazy Ambient Cursor Spotlight */}
      <div
        ref={glowRef}
        className="hidden md:block fixed top-0 left-0 w-[680px] h-[680px] rounded-full opacity-100"
        style={{
          willChange: 'transform',
          background:
            'radial-gradient(circle, rgb(var(--accent-rgb) / 0.055) 0%, rgb(var(--accent-rgb) / 0.015) 38%, transparent 70%)',
        }}
      />

      {/* Whisper-Thin Swiss Architectural Framing Lines */}
      <div className="hidden sm:block fixed inset-y-0 left-10 w-[1px] bg-white/[0.035]" />
      <div className="hidden sm:block fixed inset-y-0 right-10 w-[1px] bg-white/[0.035]" />

      {/* Four Subtle Corner Registration Crosshairs (+) */}
      <span className="hidden sm:block fixed top-20 left-[35px] font-mono text-[11px] leading-none text-white/[0.14] select-none">
        +
      </span>
      <span className="hidden sm:block fixed top-20 right-[35px] font-mono text-[11px] leading-none text-white/[0.14] select-none">
        +
      </span>
      <span className="hidden sm:block fixed bottom-16 left-[35px] font-mono text-[11px] leading-none text-white/[0.14] select-none">
        +
      </span>
      <span className="hidden sm:block fixed bottom-16 right-[35px] font-mono text-[11px] leading-none text-white/[0.14] select-none">
        +
      </span>
    </div>
  );
}
