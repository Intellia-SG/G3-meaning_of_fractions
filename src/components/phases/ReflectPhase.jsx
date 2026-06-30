import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import { narrate, stopNarration, say, celebrate } from '../../utils/audio';

/* ── Confetti piece ── */
const CONFETTI_COLORS = ['#FF7043', '#FFC107', '#7B2FF7', '#4CAF50', '#00BCD4', '#E91E63', '#FF5722', '#FFD54F'];

function Confetti({ count = 60 }) {
  const pieces = useRef(Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    size: 6 + Math.random() * 10,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    delay: Math.random() * 3,
    duration: 3 + Math.random() * 2,
    rotate: Math.random() * 360,
    shape: Math.random() > 0.5 ? '50%' : '2px',
  }))).current;

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
      {pieces.map(p => (
        <motion.div
          key={p.id}
          style={{ position: 'absolute', top: -20, left: `${p.x}%`, width: p.size, height: p.size, borderRadius: p.shape, background: p.color }}
          animate={{ y: ['0vh', '110vh'], rotate: [p.rotate, p.rotate + 540], opacity: [1, 1, 0] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
        />
      ))}
    </div>
  );
}

/* ── Animated counter ── */
function AnimatedCounter({ target, duration = 2000 }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 30);
    const t = setInterval(() => {
      start += step;
      if (start >= target) { setVal(target); clearInterval(t); }
      else setVal(Math.floor(start));
    }, 30);
    return () => clearInterval(t);
  }, [target, duration]);
  return <>{val}</>;
}

/* ── Star Rating ── */
function StarRating({ stars }) {
  return (
    <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: i < stars ? 1 : 0.6, rotate: 0, opacity: i < stars ? 1 : 0.25 }}
          transition={{ delay: 0.5 + i * 0.4, type: 'spring', stiffness: 300, damping: 15 }}
          style={{ fontSize: '3.5rem', lineHeight: 1, filter: i < stars ? 'drop-shadow(0 0 12px #FFC107)' : 'none' }}
        >
          ⭐
        </motion.div>
      ))}
    </div>
  );
}

/* ── Insight cards ── */
const INSIGHTS = [
  { id: 0, icon: '🍕', text: 'A fraction describes EQUAL parts of a whole', color: '#FF7043' },
  { id: 1, icon: '🔢', text: 'The DENOMINATOR tells us how many equal parts', color: '#7B2FF7' },
  { id: 2, icon: '✏️', text: 'The NUMERATOR tells us how many parts we have', color: '#FF9800' },
  { id: 3, icon: '🌍', text: 'Fractions are everywhere — food, time, money!', color: '#4CAF50' },
  { id: 4, icon: '⚖️', text: 'Bigger denominator = smaller each piece', color: '#00BCD4' },
];

const CHARACTERS = [
  { emoji: '🧑‍🍳', name: 'Mike', color: '#FF7043' },
  { emoji: '👩‍🏫', name: 'Sarah', color: '#43A047' },
  { emoji: '🧑‍🏆', name: 'Lucas', color: '#FFA726' },
  { emoji: '👩‍🎨', name: 'Aisha', color: '#AB47BC' },
  { emoji: '👩‍🔬', name: 'Priya', color: '#26C6DA' },
  { emoji: '🧑‍🎤', name: 'Zara', color: '#5C6BC0' },
];

const RANK_DATA = {
  3: { label: 'Fraction Master!', icon: '🎓', color: '#FFD700', desc: 'You nailed it! Perfect score!' },
  2: { label: 'Fraction Expert!', icon: '🌟', color: '#7B2FF7', desc: 'Outstanding performance!' },
  1: { label: 'Fraction Learner!', icon: '📚', color: '#FF9800', desc: 'Great effort! Keep practising!' },
  0: { label: 'Keep Practising!', icon: '💪', color: '#EF5350', desc: 'Every expert started here!' },
};

export default function ReflectPhase() {
  const { score, stars } = useSessionStore();
  const earnedStars = Math.max(0, Math.min(3, stars));
  const rank = RANK_DATA[earnedStars] || RANK_DATA[0];

  const [phase, setPhase] = useState('score'); // score | certificate | insights | celebration
  const [pickedInsights, setPickedInsights] = useState([]);
  const [showShare, setShowShare] = useState(false);

  useEffect(() => {
    if (phase === 'score') {
      narrate([celebrate("You Did It!")]);
    }
    const t1 = setTimeout(() => setPhase('certificate'), 2800);
    return () => {
      clearTimeout(t1);
      stopNarration();
    };
  }, [phase]);

  const toggleInsight = (id) => {
    const isNowSelected = !pickedInsights.includes(id);
    setPickedInsights(prev => isNowSelected ? [...prev, id] : prev.filter(x => x !== id));
    if (isNowSelected) {
      const insight = INSIGHTS.find(i => i.id === id);
      narrate([say(insight.text.replace('=', 'equals').replace('-', ''))]);
    } else {
      stopNarration();
    }
  };

  return (
    <div style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '80px 24px 60px', gap: 40, position: 'relative' }}>
      <Confetti />

      {/* ═══ PHASE 1: Score reveal ═══ */}
      <AnimatePresence>
        {phase === 'score' && (
          <motion.div
            key="score"
            exit={{ opacity: 0, scale: 0.8, y: -40 }}
            style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, zIndex: 1 }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.3, 1] }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              style={{ fontSize: '7rem', lineHeight: 1 }}
            >
              🎉
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 6vw, 3.5rem)', margin: 0 }}
            >
              You Did It!
            </motion.h1>
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8, type: 'spring', stiffness: 200 }}
              style={{ padding: '32px 56px', borderRadius: 28, background: 'rgba(255,193,7,0.12)', border: '2px solid rgba(255,193,7,0.4)', display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}
            >
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 2 }}>Total Score</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '5rem', fontWeight: 800, color: 'var(--gold)', lineHeight: 1 }}>
                <AnimatedCounter target={score} duration={1800} />
              </div>
              <div style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.6)' }}>points earned</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ PHASE 2+: Certificate + Insights ═══ */}
      {phase !== 'score' && (
        <div style={{ width: '100%', maxWidth: 680, display: 'flex', flexDirection: 'column', gap: 28, zIndex: 1 }}>

          {/* Certificate card */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 180, damping: 18 }}
            style={{ background: 'linear-gradient(135deg, rgba(30,15,70,0.95), rgba(10,10,46,0.9))', backdropFilter: 'blur(20px)', border: `2px solid ${rank.color}40`, borderRadius: 28, overflow: 'hidden', boxShadow: `0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 ${rank.color}30` }}
          >
            {/* Fireworks banner */}
            <div style={{ height: 140, overflow: 'hidden', position: 'relative' }}>
              <img src="/reflect_fireworks.png" alt="Celebration" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent, rgba(10,5,40,0.9))' }} />
              <div style={{ position: 'absolute', bottom: 16, left: 0, right: 0, textAlign: 'center' }}>
                <motion.div
                  animate={{ rotate: [0, -8, 8, -4, 4, 0] }}
                  transition={{ duration: 1.2, delay: 0.5 }}
                  style={{ fontSize: '2.5rem', lineHeight: 1 }}
                >
                  {rank.icon}
                </motion.div>
              </div>
            </div>

            <div style={{ padding: '24px 32px 32px', display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center', textAlign: 'center' }}>
              {/* Rank */}
              <div>
                <div style={{ display: 'inline-block', padding: '4px 16px', borderRadius: 99, background: `${rank.color}25`, border: `1px solid ${rank.color}50`, color: rank.color, fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 8 }}>
                  Fraction Journey Complete
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 6vw, 2.8rem)', margin: '0 0 8px', color: rank.color, fontWeight: 900 }}>{rank.label}</h2>
                <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: 'clamp(1.1rem, 3vw, 1.3rem)', fontWeight: 600 }}>{rank.desc}</p>
              </div>

              {/* Stars */}
              <StarRating stars={earnedStars} />

              {/* Stats row */}
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
                {[
                  { label: 'Total Score', value: `⭐ ${score}`, color: '#FFC107' },
                  { label: 'Worlds Explored', value: '🌍 4', color: '#4CAF50' },
                  { label: 'Demos Completed', value: '🏗️ 4', color: '#7B2FF7' },
                ].map(stat => (
                  <div key={stat.label} style={{ padding: '14px 20px', borderRadius: 16, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 4vw, 2rem)', fontWeight: 900, color: stat.color }}>{stat.value}</div>
                    <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Characters cheering */}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap', padding: '12px 0' }}>
                {CHARACTERS.map((c, i) => (
                  <motion.div
                    key={c.name}
                    title={c.name}
                    animate={{ y: [0, -12, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2, ease: 'easeInOut' }}
                    style={{ width: 52, height: 52, borderRadius: '50%', background: `linear-gradient(135deg, ${c.color}, ${c.color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', boxShadow: `0 4px 16px ${c.color}40` }}
                  >
                    {c.emoji}
                  </motion.div>
                ))}
              </div>
              <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)', margin: 0 }}>All your friends are celebrating with you! 🎊</p>

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                <motion.button className="btn btn-outline btn-sm" onClick={() => window.location.reload()} whileHover={{ scale: 1.05 }}>
                  🔄 Play Again
                </motion.button>
                <motion.button className="btn btn-primary btn-sm" whileHover={{ scale: 1.05 }}>
                  📘 Next Lesson
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* What I Learned wall */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{ background: 'rgba(20,15,60,0.85)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 24, padding: '28px' }}
          >
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 4vw, 2rem)', fontWeight: 900, margin: '0 0 8px', textAlign: 'center' }}>📌 What I Learned Today</h3>
            <p style={{ color: 'rgba(255,255,255,0.8)', textAlign: 'center', fontSize: 'clamp(1rem, 2.5vw, 1.2rem)', margin: '0 0 24px', fontWeight: 600 }}>
              Tap the cards you understand! ({pickedInsights.length}/5 pinned)
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {INSIGHTS.map((ins, i) => {
                const pinned = pickedInsights.includes(ins.id);
                return (
                  <motion.div
                    key={ins.id}
                    onClick={() => toggleInsight(ins.id)}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 14, border: `2px solid ${pinned ? ins.color : 'rgba(255,255,255,0.08)'}`, background: pinned ? `${ins.color}15` : 'rgba(255,255,255,0.04)', cursor: 'pointer', transition: 'all 0.25s' }}
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <motion.div
                      animate={pinned ? { scale: [1, 1.3, 1] } : {}}
                      style={{ width: 40, height: 40, borderRadius: '50%', background: `${ins.color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0, border: `2px solid ${ins.color}40` }}
                    >
                      {pinned ? '📌' : ins.icon}
                    </motion.div>
                    <div style={{ flex: 1, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'clamp(1rem, 3vw, 1.2rem)', color: pinned ? '#fff' : 'rgba(255,255,255,0.85)' }}>
                      {ins.text}
                    </div>
                    <div style={{ fontSize: '1.1rem', opacity: pinned ? 1 : 0.3 }}>
                      {pinned ? '✅' : '⬜'}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <AnimatePresence>
              {pickedInsights.length >= 3 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  style={{ marginTop: 16, padding: '14px 20px', borderRadius: 14, background: 'rgba(76,175,80,0.15)', border: '2px solid var(--green)', textAlign: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--green-light)' }}
                >
                  🎉 Amazing! You've truly mastered {pickedInsights.length} fraction concepts!
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Journey recap */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            style={{ background: 'rgba(20,15,60,0.85)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 24, padding: '28px' }}
          >
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 4vw, 2rem)', fontWeight: 900, margin: '0 0 24px', textAlign: 'center' }}>🗺️ Your Journey</h3>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
              {[
                { icon: '🤔', label: 'Wonder', color: '#2196F3', desc: 'Sparked curiosity' },
                { icon: '📖', label: 'Story', color: '#FF9800', desc: 'Learned the tale' },
                { icon: '🧪', label: 'Simulate', color: '#7B2FF7', desc: 'Explored hands-on' },
                { icon: '🎮', label: 'Play', color: '#4CAF50', desc: 'Conquered 4 worlds' },
                { icon: '📝', label: 'Reflect', color: '#1565C0', desc: 'Made it yours!' },
              ].map((step, i) => (
                <motion.div
                  key={step.label}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.9 + i * 0.15, type: 'spring', stiffness: 250 }}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '14px 16px', borderRadius: 16, background: `${step.color}15`, border: `1px solid ${step.color}40`, minWidth: 90 }}
                >
                  <div style={{ fontSize: '1.8rem' }}>{step.icon}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.8rem', fontWeight: 700, color: step.color }}>{step.label}</div>
                  <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', textAlign: 'center' }}>{step.desc}</div>
                  <div style={{ fontSize: '0.9rem' }}>✅</div>
                </motion.div>
              ))}
            </div>
          </motion.div>

        </div>
      )}
    </div>
  );
}
