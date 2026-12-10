import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { ACTIVITIES } from '../data/activities';

export default function AboutModal({ isOpen, onClose }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm"
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pointer-events-none">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="About Break The Loop"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto w-full max-w-xl rounded-2xl bg-[#0D0D11] border border-white/[0.1] p-7 sm:p-10 relative"
            >
              <button
                type="button"
                onClick={onClose}
                aria-label="Close about modal"
                className="absolute top-6 right-6 p-2 rounded-full text-ink-muted hover:text-ink-primary hover:bg-white/[0.06] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-lime-electric mb-3">
                MANIFESTO
              </p>

              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink-primary mb-5 leading-tight">
                Break the autopilot.
                <br />
                One small action at a time.
              </h2>

              <div className="space-y-4 font-sans text-sm sm:text-base text-ink-muted leading-relaxed">
                <p>
                  Most days blur together because we repeat the same routes, screens, and safe
                  decisions without noticing. <strong className="text-ink-primary font-medium">BREAK THE LOOP</strong> is
                  not another productivity dashboard or rigid habit system.
                </p>
                <p>
                  It is a daily interruption. Press the button, let the chaos settle, and commit to
                  one concrete 5–60 minute action across eight dimensions—Physical, Mental, Social,
                  Creative, Courage, Discipline, Exploration, and Learning.
                </p>
                <p>
                  Everything runs locally in your browser with{' '}
                  <span className="text-ink-primary">{ACTIVITIES.length} handcrafted challenges</span>,
                  zero accounts, and zero noise.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-white/[0.08] flex items-center justify-between">
                <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-ink-faint">
                  ONE DAY. ONE ACTION. A DIFFERENT YOU.
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-full bg-lime-electric text-obsidian font-mono text-xs font-semibold tracking-[0.14em] uppercase hover:bg-white transition-colors"
                >
                  GOT IT
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
