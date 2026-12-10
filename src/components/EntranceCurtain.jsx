import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SESSION_KEY = 'btl_curtain_seen';

/**
 * Whisper-fast 0.8s Swiss broken-loop entrance curtain (runs once per session).
 */
export default function EntranceCurtain() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return false;
    try {
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return undefined;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }

    const timer = setTimeout(() => {
      setVisible(false);
    }, 820);

    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="entrance-curtain"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          aria-hidden="true"
          className="fixed inset-0 z-[60] bg-obsidian flex flex-col items-center justify-center pointer-events-none"
        >
          <div className="relative flex flex-col items-center gap-5">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
              <motion.circle
                cx="32"
                cy="32"
                r="20"
                stroke="#F4F4F0"
                strokeWidth="3.2"
                strokeLinecap="round"
                initial={{ pathLength: 0, rotate: -90 }}
                animate={{ pathLength: 0.74, rotate: -35 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: '32px 32px' }}
              />
              <motion.circle
                cx="47"
                cy="19"
                r="4.5"
                fill="var(--accent)"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.38, type: 'spring', stiffness: 420, damping: 20 }}
              />
            </svg>

            <motion.span
              initial={{ opacity: 0, letterSpacing: '0.35em' }}
              animate={{ opacity: 0.8, letterSpacing: '0.22em' }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="font-mono text-[10px] uppercase text-ink-muted"
            >
              BREAK THE LOOP.
            </motion.span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
