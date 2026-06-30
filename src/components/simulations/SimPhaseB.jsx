import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import ShapeCanvas from '../ui/ShapeCanvas';
import FractionBar from '../ui/FractionBar';

// Generate 3 distractors for a fraction n/d
function generateDistractors(n, d) {
  const candidates = [
    { n: d, d: n },                           // swapped
    { n: n + 1, d },                          // numerator +1
    { n: Math.max(1, n - 1), d },             // numerator -1
    { n, d: d + 1 },                          // denominator +1
    { n, d: Math.max(n + 1, d - 1) },         // denominator -1 (keep valid)
  ];
  return candidates
    .filter(x => !(x.n === n && x.d === d) && x.n >= 1 && x.d > x.n)
    .slice(0, 3);
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const BASE_ROUNDS = [
  { n: 1, d: 2, shape: 'circle' },
  { n: 3, d: 4, shape: 'rectangle' },
  { n: 2, d: 3, shape: 'circle' },
  { n: 1, d: 4, shape: 'square' },
  { n: 2, d: 5, shape: 'rectangle' },
  { n: 3, d: 6, shape: 'circle' },
];

function buildRounds() {
  return BASE_ROUNDS.map(r => {
    const distractors = generateDistractors(r.n, r.d);
    const options = shuffle([{ n: r.n, d: r.d }, ...distractors]);
    return { ...r, options };
  });
}

const ROUNDS = buildRounds();
const TOTAL_ROUNDS = ROUNDS.length;

export default function SimPhaseB() {
  const advancePhase = useSessionStore(state => state.advancePhase);
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState(null); // { correct: bool, chosenIdx: number }
  const [stars, setStars] = useState(0);
  const [flipsUsed, setFlipsUsed] = useState(0);
  const [revealed, setRevealed] = useState([false, false, false, false]);

  const current = ROUNDS[round];

  const handleFlip = useCallback((idx) => {
    if (feedback) return;
    const newRevealed = [...revealed];
    newRevealed[idx] = true;
    setRevealed(newRevealed);
    setFlipsUsed(f => f + 1);

    const opt = current.options[idx];
    if (opt.n === current.n && opt.d === current.d) {
      const newFlips = flipsUsed + 1;
      const earnedStars = newFlips <= 2 ? 3 : newFlips === 3 ? 2 : 1;
      setFeedback({ correct: true, chosenIdx: idx });
      setStars(s => s + earnedStars);

      setTimeout(() => {
        setFeedback(null);
        setFlipsUsed(0);
        setRevealed([false, false, false, false]);
        if (round < TOTAL_ROUNDS - 1) {
          setRound(r => r + 1);
        } else {
          setTimeout(() => advancePhase(), 800);
        }
      }, 1200);
    } else {
      setFeedback({ correct: false, chosenIdx: idx });
      setTimeout(() => setFeedback(null), 700);
    }
  }, [feedback, revealed, flipsUsed, current, round, advancePhase]);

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
          background: 'rgba(99,102,241,0.20)', fontSize: '0.8rem', fontWeight: 700,
          color: '#a5b4fc', letterSpacing: '1px', textTransform: 'uppercase',
          border: '1px solid rgba(99,102,241,0.35)', marginBottom: 8,
        }}>
          Simulation B · Fraction Matcher 🃏
        </div>
        <h2 className="simulate-label">Match the fraction to the shaded shape!</h2>
        <p className="simulate-sublabel">
          Round {round + 1} of {TOTAL_ROUNDS} · Flips used: {flipsUsed}
        </p>
      </div>

      {/* Stars earned so far */}
      <div style={{ display: 'flex', gap: 4, justifyContent: 'center', fontSize: '1.4rem', marginBottom: 8 }}>
        {Array.from({ length: Math.min(stars, 3 * TOTAL_ROUNDS) }).map((_, i) => (
          <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.05 }}>⭐</motion.span>
        ))}
      </div>

      {/* Round progress dots */}
      <div className="progress-dots">
        {ROUNDS.map((_, i) => (
          <div key={i} className={`progress-dot ${i < round ? 'completed' : i === round ? 'active' : ''}`} />
        ))}
      </div>

      {/* Tip */}
      <div className="simulate-tip">
        💡 Fewer flips = more stars! Use ≤ 2 flips for ⭐⭐⭐
      </div>

      {/* Main layout: shape left, options right */}
      <div className="matcher-layout">
        {/* Shape panel */}
        <div className="matcher-shape-panel">
          <div className="matcher-shape-label">What fraction is shaded?</div>
          <motion.div
            key={round}
            className="glass-card"
            style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <ShapeCanvas
              shape={current.shape}
              denominator={current.d}
              numerator={current.n}
              size={170}
            />
            <div style={{
              fontFamily: 'var(--font-display)', fontSize: '0.85rem', fontWeight: 700,
              color: 'var(--text-muted)',
            }}>
              {current.n} out of {current.d} parts shaded
            </div>
          </motion.div>
        </div>

        {/* Options panel */}
        <div className="matcher-options">
          {current.options.map((opt, idx) => {
            const isRevealed = revealed[idx];
            const isChosen = feedback?.chosenIdx === idx;
            const isCorrectChoice = isChosen && feedback?.correct;
            const isWrongChoice = isChosen && !feedback?.correct;

            return (
              <motion.div
                key={`${round}-${idx}`}
                className={`option-btn ${isCorrectChoice ? 'correct' : isWrongChoice ? 'wrong' : ''}`}
                style={{
                  minHeight: 90,
                  flexDirection: 'column',
                  cursor: isRevealed || feedback ? 'default' : 'pointer',
                  background: !isRevealed
                    ? 'linear-gradient(135deg, rgba(92,107,192,0.30), rgba(92,107,192,0.15))'
                    : undefined,
                  borderColor: !isRevealed ? 'rgba(92,107,192,0.50)' : undefined,
                }}
                onClick={() => handleFlip(idx)}
                whileHover={!isRevealed && !feedback ? { scale: 1.04, borderColor: 'var(--gold)' } : {}}
                whileTap={!isRevealed && !feedback ? { scale: 0.97 } : {}}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <AnimatePresence mode="wait">
                  {isRevealed ? (
                    <motion.div
                      key="revealed"
                      initial={{ rotateY: 90, opacity: 0 }}
                      animate={{ rotateY: 0, opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <FractionBar numerator={opt.n} denominator={opt.d} />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="hidden"
                      style={{ fontSize: '2rem', color: 'rgba(92,107,192,0.6)' }}
                    >
                      ?
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Feedback */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            className={`sim-feedback ${feedback.correct ? 'correct' : 'wrong'}`}
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            {feedback.correct
              ? `✅ Correct! ${flipsUsed <= 2 ? '⭐⭐⭐ Perfect!' : flipsUsed === 3 ? '⭐⭐ Great!' : '⭐ Good try!'}`
              : '❌ Not quite — flip another card!'}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
