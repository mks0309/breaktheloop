import React, { useEffect, useRef } from 'react';

/**
 * Ultra-minimalist desktop studio cursor ring.
 * Activates only on fine pointers (mouse/trackpad) and respects reduced motion.
 */
export default function StudioCursor() {
  const ringRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const isFine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFine || reduced) return undefined;

    const ring = ringRef.current;
    if (!ring) return undefined;

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let visible = false;
    let interactive = false;
    let rafId;

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        curX = mouseX;
        curY = mouseY;
      }

      const target = e.target;
      const isInteractive = Boolean(
        target && target.closest && target.closest('button, a, input, textarea, select, [role="radio"]')
      );
      if (isInteractive !== interactive) {
        interactive = isInteractive;
        ring.dataset.active = interactive ? 'true' : 'false';
      }
    };

    const onLeave = () => {
      visible = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);

    const tick = () => {
      curX += (mouseX - curX) * 0.2;
      curY += (mouseY - curY) * 0.2;

      const scale = interactive ? 1.55 : 1;
      ring.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale})`;
      ring.style.opacity = visible ? (interactive ? '0.85' : '0.35') : '0';

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      data-active="false"
      className="fixed top-0 left-0 z-50 w-7 h-7 rounded-full border border-lime-electric pointer-events-none opacity-0 transition-opacity duration-200 hidden md:block data-[active=true]:bg-lime-electric/10"
      style={{ willChange: 'transform, opacity' }}
    />
  );
}
