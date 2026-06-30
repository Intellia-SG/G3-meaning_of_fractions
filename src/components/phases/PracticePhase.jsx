import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import ShapeCanvas from '../ui/ShapeCanvas';
import FractionBar from '../ui/FractionBar';

/* ── Helpers ─────────────────────────────────────────── */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function randomFrom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function genFractionDistractors(n, d) {
  return [
    { n: d, d: n },
    { n: Math.min(n + 1, d - 1), d },
    { n: Math.max(1, n - 1), d },
  ].filter(x => !(x.n === n && x.d === d) && x.n >= 1 && x.d > x.n).slice(0, 3);
}

/* ── Question bank ──────────────────────────────────── */
const SHAPES = ['circle', 'rectangle', 'square'];
const CHARS  = ['Mike', 'Sarah', 'Aisha', 'Lucas', 'Priya', 'John'];
const FOODS  = ['sandwich', 'chocolate bar', 'pizza', 'cake'];
const DENOMS = [2, 3, 4, 5, 6, 8];

function genQuestion(template) {
  switch (template) {
    case 'shaded_shape': {
      const d = randomFrom(DENOMS);
      const n = randomInt(1, d - 1);
      const shape = randomFrom(SHAPES);
      const correct = `${n}/${d}`;
      const distractors = genFractionDistractors(n, d).map(x => `${x.n}/${x.d}`);
      return {
        type: 'shaded_shape', shape, n, d,
        prompt: 'What fraction of this shape is shaded?',
        correct,
        options: shuffle([correct, ...distractors]),
      };
    }
    case 'word_problem': {
      const char = randomFrom(CHARS);
      const food = randomFrom(FOODS);
      const d = randomFrom(DENOMS);
      const n = randomInt(1, d - 1);
      const correct = `${n}/${d}`;
      return {
        type: 'word_problem',
        prompt: `${char} cut a ${food} into ${d} equal pieces and ate ${n}. What fraction did ${char} eat?`,
        correct,
        options: shuffle([correct, ...genFractionDistractors(n, d).map(x => `${x.n}/${x.d}`)]),
      };
    }
    case 'numerator': {
      const d = randomFrom(DENOMS);
      const n = randomInt(1, d - 1);
      const correct = `${n}`;
      return {
        type: 'numerator',
        prompt: `In the fraction ${n}/${d}, what is the NUMERATOR?`,
        correct,
        options: shuffle([correct, `${d}`, `${n + 1}`, `${Math.max(1, n - 1)}`]),
      };
    }
    case 'denominator': {
      const d = randomFrom(DENOMS);
      const n = randomInt(1, d - 1);
      const correct = `${d}`;
      return {
        type: 'denominator',
        prompt: `In the fraction ${n}/${d}, what is the DENOMINATOR?`,
        correct,
        options: shuffle([correct, `${n}`, `${d + 1}`, `${Math.max(2, d - 1)}`]),
      };
    }
    case 'equal_parts': {
      const d = randomFrom([2, 3, 4]);
      const shape = randomFrom(SHAPES);
      const isEqual = Math.random() > 0.5;
      return {
        type: 'true_false',
        prompt: `This shape shows ${d} equal parts. True or False?`,
        shape, d: isEqual ? d : 1, n: 0,
        correct: isEqual ? 'True' : 'False',
        options: ['True', 'False'],
      };
    }
    default:
      return genQuestion('shaded_shape');
  }
}

const TEMPLATES = [
  'shaded_shape', 'shaded_shape', 'shaded_shape', 'shaded_shape',
  'word_problem', 'word_problem', 'word_problem',
  'numerator', 'denominator',
  'equal_parts',
];

function buildQuestions() {
  return shuffle(TEMPLATES).map((t, i) => ({ ...genQuestion(t), id: i + 1 }));
}

/* ── Component ──────────────────────────────────────── */
export default function PracticePhase() {
  const { initPractice, questions, currentQuestionIndex, submitAnswer, nextQuestion, score, streak } = useSessionStore();
  const [feedback, setFeedback] = useState(null); // { correct: bool, chosen: string }
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    if (questions.length === 0) {
      initPractice(buildQuestions());
    }
  }, [initPractice, questions.length]);

  const handleSelect = useCallback((opt) => {
    if (answered) return;
    const q = questions[currentQuestionIndex];
    const isCorrect = opt === q.correct;
    setAnswered(true);
    setFeedback({ correct: isCorrect, chosen: opt });
    submitAnswer({ questionId: q.id, correct: isCorrect });

    setTimeout(() => {
      setFeedback(null);
      setAnswered(false);
      nextQuestion();
    }, 1200);
  }, [answered, questions, currentQuestionIndex, submitAnswer, nextQuestion]);

  if (questions.length === 0) {
    return (
      <div className="play-phase" style={{ justifyContent: 'center' }}>
        <div style={{ fontSize: '2rem' }}>⏳ Loading challenge…</div>
      </div>
    );
  }

  const q = questions[currentQuestionIndex];
  const totalQ = questions.length;
  const progress = ((currentQuestionIndex) / totalQ) * 100;

  return (
    <motion.div
      className="play-phase"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Header */}
      <div className="play-header">
        <div style={{
          display: 'inline-block', padding: '6px 18px', borderRadius: 9999,
          background: 'rgba(255,167,38,0.20)', fontSize: '0.8rem', fontWeight: 700,
          color: '#FFA726', letterSpacing: '1px', textTransform: 'uppercase',
          border: '1px solid rgba(255,167,38,0.35)', marginBottom: 8,
        }}>
          Practice · Lucas's Challenge 🎯
        </div>
        <h1 className="play-title">Fraction Challenge!</h1>
        <p className="play-subtitle">Question {currentQuestionIndex + 1} of {totalQ}</p>
      </div>

      {/* Progress bar + score */}
      <div className="practice-progress">
        <div className="practice-progress-bar">
          <motion.div
            className="practice-progress-fill"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <div className="practice-score-badge">⭐ {score} pts</div>
      </div>

      {/* Streak badge */}
      <AnimatePresence>
        {streak >= 3 && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            style={{
              padding: '6px 16px', borderRadius: 9999,
              background: 'rgba(255,193,7,0.25)', border: '1px solid rgba(255,193,7,0.5)',
              fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--gold)',
              fontSize: '0.9rem',
            }}
          >
            🔥 {streak} streak! +5 bonus per correct!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lucas avatar + question */}
      <motion.div
        className="mascot-container"
        key={`mascot-${currentQuestionIndex}`}
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div style={{
          width: 56, height: 56, borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, #FFA726, #E65100)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.8rem', boxShadow: '0 4px 16px rgba(255,167,38,0.35)',
        }}>
          🧑‍🏆
        </div>
        <div className="speech-bubble" style={{ maxWidth: 260 }}>{q.prompt}</div>
      </motion.div>

      {/* Shape visual (for visual questions) */}
      <AnimatePresence mode="wait">
        {(q.type === 'shaded_shape' || q.type === 'true_false') && q.shape && (
          <motion.div
            key={`shape-${currentQuestionIndex}`}
            className="question-card"
            style={{ maxWidth: 320, padding: '24px' }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <ShapeCanvas shape={q.shape} denominator={q.d} numerator={q.n ?? 0} size={180} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Options */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`options-${currentQuestionIndex}`}
          className="options-grid"
          style={{ maxWidth: 520, width: '100%' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          {q.options.map((opt, i) => {
            const isChosen = feedback?.chosen === opt;
            const isCorrectOpt = opt === q.correct;
            const showCorrect = feedback && isCorrectOpt;
            const showWrong   = feedback && isChosen && !feedback.correct;

            // Determine if option looks like a fraction (contains /)
            const isFraction = typeof opt === 'string' && opt.includes('/');
            const [on, od] = isFraction ? opt.split('/').map(Number) : [];

            return (
              <motion.div
                key={opt}
                className={`option-btn ${showCorrect ? 'correct' : showWrong ? 'wrong' : ''}`}
                style={{ minHeight: isFraction ? 100 : 64, flexDirection: 'column' }}
                onClick={() => handleSelect(opt)}
                whileHover={!answered ? { scale: 1.03 } : {}}
                whileTap={!answered ? { scale: 0.97 } : {}}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                {isFraction
                  ? <FractionBar numerator={on} denominator={od} />
                  : opt
                }
              </motion.div>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Feedback overlay banner */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            className={`sim-feedback ${feedback.correct ? 'correct' : 'wrong'}`}
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{ maxWidth: 480, textAlign: 'center' }}
          >
            {feedback.correct
              ? `✅ That's right! Fantastic work! ${streak >= 3 ? '🔥 Streak bonus!' : ''}`
              : `❌ Not quite — the answer is ${q.correct}. Keep going!`}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
