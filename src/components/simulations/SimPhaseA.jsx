import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import ShapeCanvas from '../ui/ShapeCanvas';

const ROUNDS = [
  { shape: 'circle',    label: 'Pizza',         target: 4, equalIdx: 0, wrongDenom: 1 },
  { shape: 'rectangle', label: 'Chocolate Bar', target: 3, equalIdx: 1, wrongDenom: 1 },
  { shape: 'square',    label: 'Sandwich',      target: 2, equalIdx: 0, wrongDenom: 1 },
  { shape: 'circle',    label: 'Pizza',         target: 6, equalIdx: 1, wrongDenom: 1 },
  { shape: 'rectangle', label: 'Ribbon',        target: 5, equalIdx: 0, wrongDenom: 1 },
];

export default function SimPhaseA() {
  const advancePhase = useSessionStore(state => state.advancePhase);
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState(null); // 'correct' | 'wrong'
  const [done, setDone] = useState(false);

  const current = ROUNDS[round];

  const handleSelect = useCallback((idx) => {
    if (feedback) return;
    if (idx === current.equalIdx) {
      setFeedback('correct');
      setTimeout(() => {
        setFeedback(null);
        if (round < ROUNDS.length - 1) {
          setRound(r => r + 1);
        } else {
          setDone(true);
          setTimeout(() => advancePhase(), 1200);
        }
      }, 1000);
    } else {
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 900);
    }
  }, [feedback, round, current.equalIdx, advancePhase]);

  // Each card: one shows EQUAL parts, one shows unequal (denominator=1 = whole = "uncut")
  const cards = [
    {
      denom: current.equalIdx === 0 ? current.target : current.wrongDenom,
      numer: 0,
      label: current.equalIdx === 0 ? `${current.target} equal parts` : 'Not equal',
    },
    {
      denom: current.equalIdx === 1 ? current.target : current.wrongDenom,
      numer: 0,
      label: current.equalIdx === 1 ? `${current.target} equal parts` : 'Not equal',
    },
  ];

  return (
    <motion.div
      className="simulate-phase"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Header */}
      <div className="simulate-header">
        <div style={{
          display: 'inline-block', padding: '6px 18px', borderRadius: 9999,
          background: 'rgba(255,193,7,0.15)', fontSize: '0.8rem', fontWeight: 700,
          color: 'var(--gold)', letterSpacing: '1px', textTransform: 'uppercase',
          border: '1px solid rgba(255,193,7,0.30)', marginBottom: 8,
        }}>
          Simulation A · The Cutter 🍕
        </div>
        <h2 className="simulate-label">
          Which {current.label} shows {current.target} EQUAL parts?
        </h2>
        <p className="simulate-sublabel">Tap the shape with perfectly equal slices</p>
      </div>

      {/* Tip */}
      <div className="simulate-tip">
        💡 Equal parts = all slices must be the same size!
      </div>

      {/* Round progress dots */}
      <div className="progress-dots">
        {ROUNDS.map((_, i) => (
          <div
            key={i}
            className={`progress-dot ${i < round ? 'completed' : i === round ? 'active' : ''}`}
          />
        ))}
      </div>

      {/* Shape cards */}
      <div className="arrangement-grid">
        {cards.map((card, idx) => {
          const isCorrect = idx === current.equalIdx;
          const isWrong = idx !== current.equalIdx;
          return (
            <motion.div
              key={`${round}-${idx}`}
              className={`arrangement-card ${
                feedback === 'correct' && isCorrect ? 'correct-reveal' :
                feedback === 'wrong' && isWrong ? 'wrong-reveal' : ''
              }`}
              onClick={() => handleSelect(idx)}
              whileHover={!feedback ? { scale: 1.03 } : {}}
              whileTap={!feedback ? { scale: 0.97 } : {}}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.15 }}
            >
              <ShapeCanvas
                shape={current.shape}
                denominator={card.denom}
                numerator={card.numer}
                size={160}
              />
              <div className="arrangement-label">{card.label}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Feedback banner */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            className={`sim-feedback ${feedback}`}
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            {feedback === 'correct' ? '✅ Correct! Equal parts!' : '❌ Try again — look carefully at the sizes!'}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Completion message */}
      <AnimatePresence>
        {done && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              textAlign: 'center', padding: '20px 32px',
              background: 'rgba(67,160,71,0.22)', border: '2px solid var(--green)',
              borderRadius: 'var(--radius-lg)',
              fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem',
            }}
          >
            🎉 Amazing! You know your equal parts! Moving on…
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
