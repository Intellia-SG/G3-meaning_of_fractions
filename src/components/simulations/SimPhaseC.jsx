import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import FractionBar from '../ui/FractionBar';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const SCENES = [
  {
    emoji: '🍎 🍎 🍎 🍊 🍊',
    scene: 'A fruit bowl',
    q: 'What fraction of the fruits are apples?',
    n: 3, d: 5,
    options: [{ n: 3, d: 5 }, { n: 2, d: 5 }, { n: 3, d: 8 }, { n: 5, d: 3 }],
  },
  {
    emoji: '⭐ ⭐ 🌟 🌟 🌟',
    scene: 'A row of stars',
    q: 'Sarah coloured 3 out of 5 stars yellow. What fraction is yellow?',
    n: 3, d: 5,
    options: [{ n: 3, d: 5 }, { n: 2, d: 5 }, { n: 1, d: 3 }, { n: 4, d: 5 }],
  },
  {
    emoji: '🍕 🍕 🍕 ❌ ❌ ❌ ❌ ❌',
    scene: "Mike's pizza",
    q: "Mike's pizza had 8 slices. He ate 5. What fraction is LEFT?",
    n: 3, d: 8,
    options: [{ n: 3, d: 8 }, { n: 5, d: 8 }, { n: 2, d: 8 }, { n: 3, d: 5 }],
  },
  {
    emoji: '📗 📗 📘 📘 📘 📘',
    scene: 'A bookshelf',
    q: 'A shelf has 6 books. 2 are green. What fraction are green?',
    n: 2, d: 6,
    options: [{ n: 2, d: 6 }, { n: 4, d: 6 }, { n: 1, d: 3 }, { n: 2, d: 4 }],
  },
  {
    emoji: '🔴 🔴 🔵 🔵 🔵 🟡',
    scene: 'Coloured balls',
    q: 'There are 6 balls. 2 are red. What fraction are red?',
    n: 2, d: 6,
    options: [{ n: 2, d: 6 }, { n: 3, d: 6 }, { n: 1, d: 4 }, { n: 4, d: 6 }],
  },
  {
    emoji: '🌷 🌷 🌹 🌹 🌹 🌻',
    scene: 'A flower garden',
    q: 'There are 6 flowers. 3 are roses. What fraction are roses?',
    n: 3, d: 6,
    options: [{ n: 3, d: 6 }, { n: 2, d: 6 }, { n: 3, d: 3 }, { n: 1, d: 2 }],
  },
];

// Build scenes with shuffled options
const ROUNDS = SCENES.map(s => ({ ...s, options: shuffle(s.options) }));
const TOTAL = ROUNDS.length;

export default function SimPhaseC() {
  const advancePhase = useSessionStore(state => state.advancePhase);
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState(null); // { correct: bool, idx: number }
  const [correct, setCorrect] = useState(0);

  const current = ROUNDS[round];

  const handleSelect = useCallback((opt, idx) => {
    if (feedback) return;
    const isCorrect = opt.n === current.n && opt.d === current.d;
    setFeedback({ correct: isCorrect, idx });
    if (isCorrect) setCorrect(c => c + 1);

    setTimeout(() => {
      setFeedback(null);
      if (round < TOTAL - 1) {
        setRound(r => r + 1);
      } else {
        setTimeout(() => advancePhase(), 800);
      }
    }, 1100);
  }, [feedback, current, round, advancePhase]);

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
          background: 'rgba(171,71,188,0.20)', fontSize: '0.8rem', fontWeight: 700,
          color: '#ce93d8', letterSpacing: '1px', textTransform: 'uppercase',
          border: '1px solid rgba(171,71,188,0.40)', marginBottom: 8,
        }}>
          Simulation C · Fraction Safari 🔍
        </div>
        <h2 className="simulate-label">Find fractions in everyday scenes!</h2>
        <p className="simulate-sublabel">
          Scene {round + 1} of {TOTAL} · Score: {correct}/{round}
        </p>
      </div>

      {/* Aisha tip */}
      <div className="simulate-tip">
        👩‍🎨 Aisha says: "Count carefully — total objects = denominator!"
      </div>

      {/* Progress dots */}
      <div className="progress-dots">
        {ROUNDS.map((_, i) => (
          <div key={i} className={`progress-dot ${i < round ? 'completed' : i === round ? 'active' : ''}`} />
        ))}
      </div>

      {/* Scene card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={round}
          className="safari-scene"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.35 }}
        >
          <div className="safari-scene-label">{current.scene}</div>
          <div className="safari-emoji">{current.emoji}</div>
          <p style={{
            fontFamily: 'var(--font-display)', fontSize: '1.15rem',
            fontWeight: 700, lineHeight: 1.5, marginTop: 12, color: 'var(--text-primary)',
          }}>
            {current.q}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Answer options */}
      <div className="options-grid" style={{ maxWidth: 440, width: '100%' }}>
        {current.options.map((opt, i) => {
          const isChosen = feedback?.idx === i;
          const isCorrect = isChosen && feedback?.correct;
          const isWrong = isChosen && !feedback?.correct;
          return (
            <motion.div
              key={`${round}-${i}`}
              className={`option-btn ${isCorrect ? 'correct' : isWrong ? 'wrong' : ''}`}
              style={{ flexDirection: 'column', minHeight: 80 }}
              onClick={() => handleSelect(opt, i)}
              whileHover={!feedback ? { scale: 1.04 } : {}}
              whileTap={!feedback ? { scale: 0.97 } : {}}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <FractionBar numerator={opt.n} denominator={opt.d} />
            </motion.div>
          );
        })}
      </div>

      {/* Feedback */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            className={`sim-feedback ${feedback.correct ? 'correct' : 'wrong'}`}
            initial={{ opacity: 0, scale: 0.85, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {feedback.correct
              ? `✅ Correct! ${current.n}/${current.d} it is!`
              : `❌ Not quite — the answer is ${current.n}/${current.d}`}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
