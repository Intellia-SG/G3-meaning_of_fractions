import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import FractionBar from '../ui/FractionBar';
import { narrate, stopNarration, say, instruct } from '../../utils/audio';

const REAL_WORLD_ITEMS = [
  { emoji: '🍫', label: 'Chocolate Bar', fraction: '1/8', desc: 'broken into 8 equal pieces', n: 1, d: 8 },
  { emoji: '🥛', label: 'Glass of Juice', fraction: '1/2', desc: 'half full of juice', n: 1, d: 2 },
  { emoji: '🕐', label: 'Clock', fraction: '1/4', desc: 'quarter past three', n: 1, d: 4 },
  { emoji: '🍕', label: 'Pizza', fraction: '3/8', desc: '3 slices of 8', n: 3, d: 8 },
  { emoji: '🎂', label: 'Birthday Cake', fraction: '2/6', desc: '2 pieces of 6', n: 2, d: 6 },
  { emoji: '🥧', label: 'Pie', fraction: '3/4', desc: 'three-quarters left', n: 3, d: 4 },
];

export default function LearnPhaseC() {
  const advancePhase = useSessionStore(state => state.advancePhase);
  const [selected, setSelected] = useState(null);

  React.useEffect(() => {
    if (selected === null) {
      narrate([instruct("Look around — fractions are everywhere! Tap any item to reveal its fraction. A chocolate bar, a glass of juice, a clock…")]);
    } else {
      narrate([say(REAL_WORLD_ITEMS[selected].desc)]);
    }
    return () => stopNarration();
  }, [selected]);

  return (
    <motion.div
      className="story-phase"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Phase badge */}
      <div style={{
        display: 'inline-block', padding: '6px 18px', borderRadius: 9999,
        background: 'rgba(255,255,255,0.10)', fontSize: '0.8rem', fontWeight: 700,
        color: '#AB47BC', letterSpacing: '1px', textTransform: 'uppercase',
        border: '1px solid rgba(171,71,188,0.35)',
      }}>
        Learn C · Fractions in Real Life 🌍
      </div>

      {/* Aisha speech */}
      <motion.div
        className="mascot-container"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div style={{
          width: 64, height: 64, borderRadius: '50%',
          background: 'linear-gradient(135deg, #AB47BC, #6A1B9A)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2rem', flexShrink: 0,
          boxShadow: '0 4px 20px rgba(171,71,188,0.35)',
        }}>
          👩‍🎨
        </div>
        <div className="speech-bubble">
          Look around — fractions are everywhere! Tap any item to reveal its fraction. A chocolate bar, a glass of juice, a clock…
        </div>
      </motion.div>

      {/* Real-world items grid */}
      <motion.div
        className="real-world-items"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        style={{ maxWidth: 600 }}
      >
        {REAL_WORLD_ITEMS.map((item, i) => (
          <motion.div
            key={item.label}
            className="real-world-item"
            onClick={() => setSelected(selected === i ? null : i)}
            style={{
              cursor: 'pointer',
              borderColor: selected === i ? 'var(--gold)' : 'rgba(255,255,255,0.12)',
              borderStyle: 'solid',
              borderWidth: 2,
              background: selected === i ? 'rgba(255,193,7,0.10)' : 'rgba(255,255,255,0.06)',
            }}
            whileHover={{ scale: 1.05, y: -4 }}
            whileTap={{ scale: 0.97 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i + 0.4 }}
          >
            <span className="real-world-emoji">{item.emoji}</span>
            <span className="real-world-label">{item.label}</span>
            <AnimatePresence>
              {selected === i && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}
                >
                  <FractionBar numerator={item.n} denominator={item.d} />
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center' }}>{item.desc}</span>
                </motion.div>
              )}
            </AnimatePresence>
            {selected !== i && (
              <span className="real-world-fraction" style={{ color: 'var(--text-muted)' }}>Tap to reveal! 👆</span>
            )}
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem', fontStyle: 'italic' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        Tap items to reveal their fractions ✨
      </motion.div>

      <motion.button
        className="btn btn-primary"
        onClick={advancePhase}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
      >
        Find fractions in the real world! 🌍
      </motion.button>
    </motion.div>
  );
}
