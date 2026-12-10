import React, { useEffect, useRef, useMemo } from 'react';
import { FLOATING_WORDS } from '../data/floatingWords';

function createWordConfigs(words, width, height) {
  const isMobile = width < 640;
  const count = isMobile ? Math.min(22, words.length) : words.length;
  const activeWords = words.slice(0, count);

  const fontWeights = [300, 400, 500, 600, 700];
  const sizePool = isMobile
    ? [14, 17, 20, 24, 30, 36]
    : [15, 20, 26, 34, 44, 56, 68];

  const cols = isMobile ? 3 : 6;
  const rows = Math.ceil(count / cols);

  return activeWords.map((text, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cellW = width / cols;
    const cellH = height / rows;

    const x = col * cellW + cellW * (0.15 + Math.random() * 0.7);
    const y = row * cellH + cellH * (0.15 + Math.random() * 0.7);

    const depth = 0.35 + Math.random() * 0.85;
    const sizeIdx = Math.floor(Math.pow(Math.random(), 1.35) * sizePool.length);
    const fontSize = sizePool[sizeIdx];
    const fontWeight = fontWeights[Math.floor(Math.random() * fontWeights.length)];

    const baseOpacity =
      fontSize >= 48
        ? 0.06 + Math.random() * 0.06
        : fontSize >= 30
          ? 0.09 + Math.random() * 0.09
          : 0.14 + Math.random() * 0.14;

    const angle = Math.random() * Math.PI * 2;
    const speed = (0.18 + Math.random() * 0.36) * depth;

    return {
      id: `${text}-${i}`,
      text,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      baseVx: Math.cos(angle) * speed,
      baseVy: Math.sin(angle) * speed,
      rotation: (Math.random() - 0.5) * 10,
      vr: (Math.random() - 0.5) * 0.04,
      scale: 1,
      depth,
      fontSize,
      fontWeight,
      baseOpacity,
      currentOpacity: baseOpacity,
      phaseOffset: Math.random() * Math.PI * 2,
      waveFreq: 0.0004 + Math.random() * 0.0005,
      isAccentFlash: i % 5 === 0,
      isOutline: i % 9 === 0,
    };
  });
}

export default function FloatingWords({ phase, onSelectWord }) {
  const containerRef = useRef(null);
  const wordElsRef = useRef([]);
  const stateRef = useRef([]);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const phaseRef = useRef(phase);
  const chaosStartRef = useRef(0);

  const wordsList = useMemo(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 640) {
      return FLOATING_WORDS.slice(0, 22);
    }
    return FLOATING_WORDS;
  }, []);

  useEffect(() => {
    const prevPhase = phaseRef.current;
    phaseRef.current = phase;

    if (phase === 'chaos' && prevPhase !== 'chaos') {
      chaosStartRef.current = performance.now();
      const width = window.innerWidth;
      const height = window.innerHeight;
      const cx = width / 2;
      const cy = height / 2;

      stateRef.current.forEach((w, idx) => {
        const dx = w.x - cx;
        const dy = w.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const dir = idx % 2 === 0 ? 1 : -1;
        const tangentX = (-dy / dist) * dir;
        const tangentY = (dx / dist) * dir;
        const burst = 11 + Math.random() * 14;

        w.vx = tangentX * burst - (dx / dist) * (2.5 + Math.random() * 3.5);
        w.vy = tangentY * burst - (dy / dist) * (2.5 + Math.random() * 3.5);
        w.vr = (Math.random() - 0.5) * 9.5;
      });
    }
  }, [phase]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    stateRef.current = createWordConfigs(wordsList, width, height);

    const handleResize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      const scaleX = nextW / (width || 1);
      const scaleY = nextH / (height || 1);
      width = nextW;
      height = nextH;

      stateRef.current.forEach((w) => {
        w.x *= scaleX;
        w.y *= scaleY;
      });
    };

    const handlePointerMove = (e) => {
      pointerRef.current = {
        x: e.clientX,
        y: e.clientY,
        active: true,
      };
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    let rafId;
    const pad = 160;

    const tick = (now) => {
      const currentPhase = phaseRef.current;
      const pointer = pointerRef.current;
      const cx = width / 2;
      const cy = height / 2;
      const chaosElapsed = now - chaosStartRef.current;

      let nearestIdx = -1;
      let nearestDist = 185;
      if (pointer.active && currentPhase === 'idle' && !prefersReduced) {
        for (let i = 0; i < stateRef.current.length; i += 1) {
          const w = stateRef.current[i];
          const d = Math.hypot(w.x - pointer.x, w.y - pointer.y);
          if (d < nearestDist) {
            nearestDist = d;
            nearestIdx = i;
          }
        }
      }

      for (let i = 0; i < stateRef.current.length; i += 1) {
        const w = stateRef.current[i];
        const el = wordElsRef.current[i];
        if (!el) continue;

        if (!prefersReduced) {
          if (currentPhase === 'chaos') {
            const dx = cx - w.x;
            const dy = cy - w.y;
            const dist = Math.hypot(dx, dy) || 1;
            const swirlDir = i % 2 === 0 ? 1 : -1;

            w.vx += (dx / dist) * 0.62 + (-dy / dist) * 0.55 * swirlDir;
            w.vy += (dy / dist) * 0.62 + (dx / dist) * 0.55 * swirlDir;

            w.vx *= 0.965;
            w.vy *= 0.965;

            w.x += w.vx;
            w.y += w.vy;
            w.rotation += w.vr;
            w.scale = 1 + Math.sin(chaosElapsed * 0.012 + w.phaseOffset) * 0.22;

            const targetOp = Math.min(0.68, w.baseOpacity * 2.8 + 0.14);
            w.currentOpacity += (targetOp - w.currentOpacity) * 0.14;

            if (w.isAccentFlash && Math.sin(now * 0.018 + i) > 0.25) {
              el.style.color = 'var(--accent)';
            } else {
              el.style.color = w.isOutline ? 'transparent' : '#F4F4F0';
            }
          } else {
            const waveX = Math.sin(now * w.waveFreq + w.phaseOffset) * 0.18 * w.depth;
            const waveY = Math.cos(now * w.waveFreq * 0.85 + w.phaseOffset) * 0.18 * w.depth;

            const speedMult = currentPhase === 'idle' ? 1 : 0.45;
            w.vx += (w.baseVx * speedMult + waveX - w.vx) * 0.04;
            w.vy += (w.baseVy * speedMult + waveY - w.vy) * 0.04;

            const isFocused = i === nearestIdx;

            if (pointer.active && currentPhase === 'idle') {
              const mdx = w.x - pointer.x;
              const mdy = w.y - pointer.y;
              const mDist = Math.hypot(mdx, mdy);
              const radius = 210;
              if (mDist < radius && mDist > 1) {
                // Keep the focused word gently steady so it is effortless to click
                const force =
                  Math.pow(1 - mDist / radius, 2) * (isFocused ? 0.35 : 2.35) * w.depth;
                w.vx += (mdx / mDist) * force;
                w.vy += (mdy / mDist) * force;
              }
            }

            w.x += w.vx;
            w.y += w.vy;

            w.vr *= 0.92;
            w.rotation += w.vr;
            w.rotation *= 0.992;

            const targetScale = isFocused ? 1.1 : 1;
            w.scale += (targetScale - w.scale) * 0.09;

            if (w.x < -pad) w.x = width + pad * 0.7;
            if (w.x > width + pad) w.x = -pad * 0.7;
            if (w.y < -pad) w.y = height + pad * 0.7;
            if (w.y > height + pad) w.y = -pad * 0.7;

            const targetOp =
              currentPhase === 'idle'
                ? isFocused
                  ? Math.min(0.72, w.baseOpacity + 0.42)
                  : w.baseOpacity
                : currentPhase === 'emerging'
                  ? w.baseOpacity * 0.22
                  : w.baseOpacity * 0.28;

            w.currentOpacity += (targetOp - w.currentOpacity) * 0.1;

            if (isFocused && !w.isOutline) {
              el.style.color = 'var(--accent)';
            } else {
              el.style.color = w.isOutline ? 'transparent' : '#F4F4F0';
            }
          }
        } else {
          const targetOp = currentPhase === 'idle' ? w.baseOpacity : w.baseOpacity * 0.25;
          w.currentOpacity += (targetOp - w.currentOpacity) * 0.1;
        }

        el.style.transform = `translate3d(${w.x.toFixed(1)}px, ${w.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${w.rotation.toFixed(2)}deg) scale(${w.scale.toFixed(3)})`;
        el.style.opacity = w.currentOpacity.toFixed(3);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [wordsList]);

  const staticStyles = useMemo(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    const sizePool = isMobile
      ? [14, 17, 20, 24, 30, 36]
      : [15, 20, 26, 34, 44, 56, 68];
    const fontWeights = [300, 400, 500, 600, 700];

    return wordsList.map((text, i) => {
      const fontSize = sizePool[(i * 3 + 1) % sizePool.length];
      const fontWeight = fontWeights[(i * 2) % fontWeights.length];
      const isOutline = i % 9 === 0;
      return {
        fontSize: `${fontSize}px`,
        fontWeight,
        letterSpacing: fontWeight <= 400 ? '0.18em' : '0.03em',
        WebkitTextStroke: isOutline ? '1px rgba(244, 244, 240, 0.55)' : undefined,
        color: isOutline ? 'transparent' : '#F4F4F0',
      };
    });
  }, [wordsList]);

  const interactive = phase === 'idle' && Boolean(onSelectWord);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-10 overflow-hidden pointer-events-none"
    >
      {wordsList.map((word, index) => (
        <button
          key={`${word}-${index}`}
          type="button"
          tabIndex={-1}
          disabled={!interactive}
          onClick={(e) => interactive && onSelectWord(word, { x: e.clientX, y: e.clientY })}
          title={interactive ? `Pull a challenge around "${word}"` : undefined}
          ref={(el) => {
            wordElsRef.current[index] = el;
          }}
          style={staticStyles[index]}
          className={`kinetic-word fixed top-0 left-0 font-display uppercase whitespace-nowrap leading-none transition-colors duration-300 bg-transparent border-0 p-1 focus:outline-none ${
            interactive ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
          }`}
        >
          {word}
        </button>
      ))}
    </div>
  );
}
