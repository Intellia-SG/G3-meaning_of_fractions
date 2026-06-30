import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import ShapeCanvas from '../ui/ShapeCanvas';
import FractionBar from '../ui/FractionBar';
import { narrate, stopNarration, say, celebrate } from '../../utils/audio';

/* ── Utilities ── */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function distractors(n, d) {
  return [
    { n: Math.min(n + 1, d - 1), d },
    { n: Math.max(1, n - 1), d },
    { n, d: d === 2 ? 4 : 2 },
  ].filter(x => !(x.n === n && x.d === d) && x.n >= 1 && x.d > x.n).slice(0, 3);
}

/* ── World Definitions ── */
const WORLDS = [
  {
    id: 'pizza',
    name: '🍕 Pizza Palace',
    desc: 'Share food with friends!',
    bg: 'linear-gradient(135deg, #3d1a00, #1a0a2e)',
    accent: '#FF7043',
    icon: '🍕',
    badge: 'CHEF',
  },
  {
    id: 'castle',
    name: '🏰 Fraction Castle',
    desc: 'Identify fractions in shapes!',
    bg: 'linear-gradient(135deg, #0d2060, #0a0a2e)',
    accent: '#7B2FF7',
    icon: '🏰',
    badge: 'KNIGHT',
  },
  {
    id: 'space',
    name: '🚀 Space Station',
    desc: 'Fraction parts & vocabulary!',
    bg: 'linear-gradient(135deg, #001a3d, #0a0a2e)',
    accent: '#00BCD4',
    icon: '🚀',
    badge: 'ASTRONAUT',
  },
  {
    id: 'ocean',
    name: '🌊 Ocean Adventure',
    desc: 'Fractions in real life!',
    bg: 'linear-gradient(135deg, #002a3a, #0a0a2e)',
    accent: '#4CAF50',
    icon: '🌊',
    badge: 'DIVER',
  },
];

/* ── Question generators per world ── */
const DENOMS = [2, 3, 4, 5, 6, 8];
const FOODS = ['pizza', 'chocolate bar', 'sandwich', 'cake', 'pie', 'cookie'];
const FRUITS = ['apple', 'orange', 'mango', 'banana', 'strawberry'];
const NAMES = ['Mike', 'Sarah', 'Aisha', 'Lucas', 'Priya', 'Zara'];
const SHAPES = ['circle', 'rectangle', 'square'];
const SEA_CREATURES = ['fish', 'crabs', 'turtles', 'dolphins', 'jellyfish'];
const SPACE_OBJECTS = ['stars', 'planets', 'rockets', 'asteroids', 'satellites'];

function makeOpts(n, d) {
  return shuffle([`${n}/${d}`, ...distractors(n, d).map(x => `${x.n}/${x.d}`)]).slice(0, 4);
}

function buildPizzaQ() {
  const d = pick(DENOMS), n = rand(1, d - 1);
  const name = pick(NAMES), food = pick(FOODS);
  const correct = `${n}/${d}`;
  const variants = [
    () => ({ text: `${name} cut a ${food} into ${d} equal pieces and ate ${n}. What fraction did ${name} eat?`, correct, options: makeOpts(n, d), type: 'text' }),
    () => ({ text: `${d} friends are sharing a ${food} equally. Each person gets how much?`, correct: `1/${d}`, options: makeOpts(1, d), type: 'text' }),
    () => { const left = d - n; return { text: `${name} had a ${food} cut into ${d} pieces. ${n} were eaten. What fraction is LEFT?`, correct: `${left}/${d}`, options: makeOpts(left, d), type: 'text' }; },
  ];
  return pick(variants)();
}

function buildCastleQ() {
  const d = pick(DENOMS), n = rand(1, d - 1), shape = pick(SHAPES);
  const correct = `${n}/${d}`;
  const variants = [
    () => ({ text: 'What fraction of this shape is shaded?', correct, options: makeOpts(n, d), type: 'shape', shape, n, d }),
    () => ({ text: 'Which fraction matches the shaded part?', correct, options: makeOpts(n, d), type: 'shape', shape, n, d }),
    () => ({ text: 'How many equal parts are shaded? Write the fraction.', correct, options: makeOpts(n, d), type: 'shape', shape, n, d }),
  ];
  return pick(variants)();
}

function buildSpaceQ() {
  const d = pick(DENOMS), n = rand(1, d - 1);
  const obj = pick(SPACE_OBJECTS);
  const correct = `${n}/${d}`;
  const variants = [
    () => ({ text: `In the fraction ${n}/${d}, what is the NUMERATOR?`, correct: `${n}`, options: shuffle([`${n}`, `${d}`, `${Math.min(n+1,d)}`, `${Math.max(n-1,1)}`]), type: 'text' }),
    () => ({ text: `In the fraction ${n}/${d}, what is the DENOMINATOR?`, correct: `${d}`, options: shuffle([`${d}`, `${n}`, `${d+1}`, `${Math.max(d-1,2)}`]), type: 'text' }),
    () => ({ text: `True or False: A fraction must always have EQUAL parts.`, correct: 'True', options: ['True', 'False'], type: 'text' }),
    () => ({ text: `An astronaut collected ${d} ${obj}. ${n} were red. What fraction were red?`, correct, options: makeOpts(n, d), type: 'text' }),
  ];
  return pick(variants)();
}

function buildOceanQ() {
  const d = pick([3,4,5,6,8]), n = rand(1, d - 1);
  const creature = pick(SEA_CREATURES), fruit = pick(FRUITS);
  const correct = `${n}/${d}`;
  const variants = [
    () => ({ text: `A diver saw ${d} ${creature}. ${n} were swimming near the coral. What fraction is that?`, correct, options: makeOpts(n, d), type: 'text' }),
    () => ({ text: `${pick(NAMES)} ate ${n} out of ${d} slices of ${fruit}. What fraction is left?`, correct: `${d-n}/${d}`, options: makeOpts(d-n, d), type: 'text' }),
    () => ({ text: `A fisherman caught ${d} fish. He released ${n} back into the ocean. What fraction did he keep?`, correct: `${d-n}/${d}`, options: makeOpts(d-n, d), type: 'text' }),
    () => ({ text: `${n} out of ${d} coral reefs are healthy. What fraction is healthy?`, correct, options: makeOpts(n, d), type: 'text' }),
  ];
  return pick(variants)();
}

const Q_BUILDERS = { pizza: buildPizzaQ, castle: buildCastleQ, space: buildSpaceQ, ocean: buildOceanQ };

function buildWorldQuestions(worldId, count = 8) {
  return Array.from({ length: count }, (_, i) => ({ id: i, ...Q_BUILDERS[worldId]() }));
}

/* ── World Selector ── */
function WorldSelector({ onSelect, completed }) {
  useEffect(() => {
    if (completed.length === 0) {
      narrate([say("Each world has its own fraction adventures. Complete them all!")]);
    }
    return () => stopNarration();
  }, [completed]);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32 }}>
      <div style={{ textAlign: 'center' }}>
        <motion.h1
          style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.4rem, 6vw, 3.2rem)', fontWeight: 900, margin: '0 0 12px' }}
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        >
          🗺️ Choose Your World
        </motion.h1>
        <motion.p
          style={{ color: 'rgba(255,255,255,0.9)', fontSize: 'clamp(1.15rem, 3vw, 1.4rem)', fontWeight: 600, margin: 0 }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        >
          Each world has its own fraction adventures. Complete them all!
        </motion.p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, width: '100%', maxWidth: 700 }}>
        {WORLDS.map((world, i) => {
          const isDone = completed.includes(world.id);
          return (
            <motion.div
              key={world.id}
              onClick={() => onSelect(world)}
              style={{ padding: '28px 24px', borderRadius: 24, background: isDone ? 'rgba(76,175,80,0.1)' : `rgba(20,15,60,0.8)`, backdropFilter: 'blur(16px)', border: `2px solid ${isDone ? 'var(--green)' : `rgba(255,255,255,0.1)`}`, cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 12, transition: 'all 0.3s', position: 'relative', overflow: 'hidden' }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.12 }}
              whileHover={{ scale: 1.03, border: `2px solid ${world.accent}`, boxShadow: `0 8px 32px rgba(0,0,0,0.4)` }}
              whileTap={{ scale: 0.97 }}
            >
              {/* Accent glow */}
              <div style={{ position: 'absolute', top: -40, right: -40, width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${world.accent}40 0%, transparent 70%)`, pointerEvents: 'none' }} />
              
              {isDone && (
                <div style={{ position: 'absolute', top: 12, right: 12, width: 28, height: 28, borderRadius: '50%', background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>✓</div>
              )}
              <div style={{ fontSize: '2.8rem', lineHeight: 1 }}>{world.icon}</div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.4rem, 4vw, 1.8rem)', fontWeight: 800, marginBottom: 8 }}>{world.name}</div>
                <div style={{ fontSize: 'clamp(1rem, 2.5vw, 1.2rem)', color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>{world.desc}</div>
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 99, background: `${world.accent}25`, border: `1px solid ${world.accent}50`, color: world.accent, fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, alignSelf: 'flex-start' }}>
                {isDone ? '✅ COMPLETED' : `🎯 ${world.badge} CHALLENGE`}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* ── World Quiz ── */
function WorldQuiz({ world, onComplete, onBack }) {
  const { initPractice, questions, currentQuestionIndex, submitAnswer, nextQuestion, score, streak } = useSessionStore();
  const [feedback, setFeedback] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [xpPop, setXpPop] = useState(null);

  useEffect(() => {
    initPractice(buildWorldQuestions(world.id, 8));
  }, [world.id]);

  const handleSelect = useCallback((opt) => {
    if (answered || questions.length === 0) return;
    const q = questions[currentQuestionIndex];
    const isCorrect = opt === q.correct;
    setAnswered(true);
    setFeedback({ correct: isCorrect, chosen: opt, q });
    submitAnswer({ questionId: q.id, correct: isCorrect });

    if (isCorrect) {
      const pts = 10 + (streak >= 3 ? 5 : 0);
      setXpPop(`+${pts}`);
      setTimeout(() => setXpPop(null), 1500);
    }

    setTimeout(() => {
      setFeedback(null);
      setAnswered(false);
      nextQuestion();
    }, 1300);
  }, [answered, questions, currentQuestionIndex, submitAnswer, nextQuestion, streak]);

  // Detect when nextQuestion ends the game
  useEffect(() => {
    if (questions.length > 0 && currentQuestionIndex >= questions.length) {
      onComplete(score);
    }
  }, [currentQuestionIndex, questions.length]);

  if (questions.length === 0) return <div style={{ textAlign: 'center', padding: 40, color: 'rgba(255,255,255,0.5)' }}>⏳ Loading questions…</div>;
  if (currentQuestionIndex >= questions.length) return null;

  const q = questions[currentQuestionIndex];
  const progress = (currentQuestionIndex / questions.length) * 100;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      {/* World header */}
      <div style={{ width: '100%', maxWidth: 660, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={onBack} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 99, padding: '8px 16px', color: '#fff', fontFamily: 'var(--font-display)', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem' }}>
          ← Worlds
        </button>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, color: world.accent }}>
          {world.icon} {world.name.split(' ').slice(1).join(' ')}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ padding: '6px 14px', borderRadius: 99, background: 'rgba(255,193,7,0.15)', border: '1px solid rgba(255,193,7,0.3)', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--gold)', fontSize: '0.9rem' }}>
            ⭐ {score}
          </div>
          {streak >= 3 && (
            <motion.div
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              style={{ padding: '6px 12px', borderRadius: 99, background: 'rgba(255,87,34,0.2)', border: '1px solid var(--coral)', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--coral)', fontSize: '0.85rem' }}
            >
              🔥 {streak}×
            </motion.div>
          )}
        </div>
      </div>

      {/* Progress */}
      <div style={{ width: '100%', maxWidth: 660 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', marginBottom: 6 }}>
          <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div style={{ height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 99, overflow: 'hidden' }}>
          <motion.div style={{ height: '100%', background: `linear-gradient(90deg, ${world.accent}, var(--gold))`, borderRadius: 99 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
        </div>
      </div>

      {/* XP popup */}
      <AnimatePresence>
        {xpPop && (
          <motion.div
            style={{ position: 'fixed', top: 120, right: 28, zIndex: 300, padding: '8px 20px', borderRadius: 99, background: `linear-gradient(135deg, ${world.accent}, var(--gold))`, color: '#1a1000', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', boxShadow: `0 4px 20px ${world.accent}60` }}
            initial={{ opacity: 0, y: 0, scale: 0.7 }}
            animate={{ opacity: 1, y: -40, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
          >
            {xpPop} pts
          </motion.div>
        )}
      </AnimatePresence>

      {/* Question card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestionIndex}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.35 }}
          style={{ width: '100%', maxWidth: 660, background: 'rgba(20,15,60,0.85)', backdropFilter: 'blur(20px)', border: `1px solid rgba(255,255,255,0.1)`, borderRadius: 24, padding: '32px 28px', boxShadow: '0 20px 60px rgba(0,0,0,0.4)', display: 'flex', flexDirection: 'column', gap: 24 }}
        >
          {/* World accent strip */}
          <div style={{ height: 4, borderRadius: 99, background: `linear-gradient(90deg, ${world.accent}, transparent)`, marginBottom: -12 }} />

          <p style={{ fontSize: 'clamp(1.3rem, 4vw, 1.6rem)', fontFamily: 'var(--font-display)', fontWeight: 800, lineHeight: 1.5, color: '#fff', margin: 0 }}>
            {q.text}
          </p>

          {q.type === 'shape' && (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <ShapeCanvas shape={q.shape} denominator={q.d} numerator={q.n} size={180} />
            </div>
          )}

          {/* Options */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            {q.options.map((opt, i) => {
              const isChosen = feedback?.chosen === opt;
              const isFraction = opt.includes('/');
              const [on, od] = isFraction ? opt.split('/').map(Number) : [];
              const showCorrect = feedback && opt === q.correct;
              const showWrong = feedback && isChosen && !feedback.correct;

              return (
                <motion.div
                  key={`${currentQuestionIndex}-${i}`}
                  onClick={() => handleSelect(opt)}
                  style={{ padding: '16px 14px', borderRadius: 16, border: `2px solid ${showCorrect ? 'var(--green)' : showWrong ? 'var(--red)' : 'rgba(255,255,255,0.12)'}`, background: showCorrect ? 'rgba(76,175,80,0.15)' : showWrong ? 'rgba(239,83,80,0.12)' : 'rgba(255,255,255,0.05)', cursor: answered ? 'default' : 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: isFraction ? 90 : 60, transition: 'all 0.25s', gap: 6 }}
                  whileHover={!answered ? { scale: 1.03, border: `2px solid ${world.accent}80` } : {}}
                  whileTap={!answered ? { scale: 0.97 } : {}}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                >
                  {isFraction
                    ? <FractionBar numerator={on} denominator={od} />
                    : <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.2rem, 3vw, 1.4rem)' }}>{opt}</span>
                  }
                </motion.div>
              );
            })}
          </div>

          {/* Feedback */}
          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                style={{ padding: '14px 20px', borderRadius: 14, background: feedback.correct ? 'rgba(76,175,80,0.15)' : 'rgba(239,83,80,0.15)', border: `2px solid ${feedback.correct ? 'var(--green)' : 'var(--red)'}`, fontFamily: 'var(--font-display)', fontWeight: 700, textAlign: 'center' }}
              >
                {feedback.correct
                  ? `✅ Correct! ${streak >= 3 ? '🔥 Streak bonus!' : 'Well done!'}`
                  : `❌ The answer is ${q.correct}`}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ── World Complete screen ── */
function WorldComplete({ world, score, onNext, onBack, allComplete }) {
  useEffect(() => {
    narrate([celebrate(`You conquered ${world.name}!`)]);
    return () => stopNarration();
  }, [world.name]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, maxWidth: 500, width: '100%', padding: 32, background: 'rgba(20,15,60,0.9)', backdropFilter: 'blur(20px)', border: `2px solid ${world.accent}50`, borderRadius: 28, boxShadow: `0 20px 60px rgba(0,0,0,0.5)` }}
    >
      <motion.div style={{ fontSize: '5rem' }} animate={{ rotate: [0, -10, 10, -5, 5, 0] }} transition={{ duration: 1, delay: 0.3 }}>
        🏆
      </motion.div>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem, 5vw, 3rem)', fontWeight: 900, margin: '0 0 12px' }}>{world.icon} World Complete!</h2>
        <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: 'clamp(1.2rem, 3vw, 1.4rem)', fontWeight: 600 }}>You conquered {world.name}!</p>
      </div>
      <div style={{ padding: '20px 40px', borderRadius: 20, background: `${world.accent}20`, border: `1px solid ${world.accent}40` }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 2 }}>Score Earned</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '3rem', fontWeight: 800, color: world.accent }}>⭐ {score}</div>
      </div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="btn btn-outline btn-sm" onClick={onBack}>← Try Another World</button>
        <motion.button className="btn btn-primary" onClick={onNext} whileHover={{ scale: 1.05 }}>
          {allComplete ? '🎉 See Results!' : '🗺️ Next World →'}
        </motion.button>
      </div>
    </motion.div>
  );
}

/* ── Play Phase Main ── */
export default function PlayPhase() {
  const advancePhase = useSessionStore(s => s.advancePhase);
  const [activeWorld, setActiveWorld] = useState(null);
  const [completedWorlds, setCompletedWorlds] = useState([]);
  const [worldScore, setWorldScore] = useState(null);
  const [view, setView] = useState('selector'); // selector | quiz | complete

  const handleWorldSelect = (world) => {
    setActiveWorld(world);
    setView('quiz');
  };

  const handleWorldComplete = (score) => {
    setWorldScore(score);
    if (!completedWorlds.includes(activeWorld.id)) {
      setCompletedWorlds(prev => [...prev, activeWorld.id]);
    }
    setView('complete');
  };

  const handleNext = () => {
    if (completedWorlds.length >= WORLDS.length) {
      advancePhase();
    } else {
      setView('selector');
    }
  };

  return (
    <div style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '80px 24px 40px', gap: 24 }}>
      <AnimatePresence mode="wait">
        {view === 'selector' && (
          <motion.div key="selector" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ width: '100%' }}>
            <WorldSelector onSelect={handleWorldSelect} completed={completedWorlds} />
            {completedWorlds.length > 0 && (
              <div style={{ textAlign: 'center', marginTop: 24 }}>
                <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: 12 }}>
                  {completedWorlds.length}/{WORLDS.length} worlds completed
                </p>
                {completedWorlds.length >= WORLDS.length && (
                  <motion.button className="btn btn-primary btn-lg" onClick={advancePhase} whileHover={{ scale: 1.05 }}>
                    🎉 See My Results! →
                  </motion.button>
                )}
              </div>
            )}
          </motion.div>
        )}

        {view === 'quiz' && activeWorld && (
          <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <WorldQuiz
              world={activeWorld}
              onComplete={handleWorldComplete}
              onBack={() => setView('selector')}
            />
          </motion.div>
        )}

        {view === 'complete' && activeWorld && (
          <motion.div key="complete" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <WorldComplete
              world={activeWorld}
              score={worldScore}
              onNext={handleNext}
              onBack={() => setView('selector')}
              allComplete={completedWorlds.length >= WORLDS.length}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
