import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Crisp electric-accent radial shockwave expanding from exact click coordinates
 * right as the chaos vortex ignites.
 */
export default function ClickShockwave({ shockwave }) {
  return (
    <div aria-hidden="true" className="fixed inset-0 z-30 pointer-events-none overflow-hidden">
      <AnimatePresence>
        {shockwave && (
          <motion.span
            key={shockwave.id}
            initial={{ scale: 0.15, opacity: 0.65 }}
            animate={{ scale: 16, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            style={{
              left: `${shockwave.x}px`,
              top: `${shockwave.y}px`,
            }}
            className="fixed w-16 h-16 -ml-8 -mt-8 rounded-full border border-lime-electric"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
