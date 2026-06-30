import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import { narrate, stopNarration, celebrate } from '../../utils/audio';

const CHARACTERS = [
  { name: 'John',  emoji: '🧑‍🎤', color: '#5C6BC0' },
  { name: 'Sarah', emoji: '👩‍🏫', color: '#43A047' },
  { name: 'Mike',  emoji: '🧑‍🍳', color: '#FF7043' },
  { name: 'Aisha', emoji: '👩‍🎨', color: '#AB47BC' },
  { name: 'Lucas', emoji: '🧑‍🏆', color: '#FFA726' },
  { name: 'Priya', emoji: '👩‍🔬', color: '#26C6DA' },
];

// Confetti pieces
function Confetti() {
  const pieces = Array.from({ length: 32 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    color: ['#ffc107', '#FF7043', '#5C6BC0', '#43A047', '#AB47BC', '#26C6DA'][i % 6],
    delay: Math.random() * 2,
    duration: 2.5 + Math.random() * 2,
    size: 8 + Math.random() * 10,
  }));

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      {pieces.map(p => (
        <motion.div
          key={p.id}
          style={{
            position: 'absolute', top: -20, left: p.left,
            width: p.size, height: p.size,
            borderRadius: 2,
            background: p.color,
          }}
          animate={{
            y: ['0vh', '110vh'],
            rotate: [0, 720],
            opacity: [1, 0.8, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
}

export default function CelebratePhase() {
  const { score, stars, questions } = useSessionStore();
  const maxScore = questions.length * 10 + (questions.length * 5); // max with streaks
  const correctCount = Math.round(score / 10);
  const totalQ = questions.length;
  const percentage = totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0;

  const [showStars, setShowStars] = useState([false, false, false]);

  useEffect(() => {
    // Reveal stars one by one
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        setShowStars(prev => {
          const next = [...prev];
          next[i] = stars > i;
          return next;
        });
      }, 600 + i * 400);
    }
  }, [stars]);

  const messages = {
    3: "🎉 Perfect! You're a true Fraction Finder!",
    2: "⭐ Great work! You've mastered fractions!",
    1: "👍 Well done! Keep practising to be a Fraction Finder!",
    0: "💪 Good try! Fractions take practice — try again!",
  };

  const audioStyles = {
    3: { text: "Perfect! You're a true Fraction Finder!", style: 'celebration' },
    2: { text: "Great work! You've mastered fractions!", style: 'celebration' },
    1: { text: "Well done! Keep practising to be a Fraction Finder!", style: 'encouragement' },
    0: { text: "Good try! Fractions take practice — try again!", style: 'encouragement' },
  };

  useEffect(() => {
    const s = Math.min(stars, 3);
    const audioMsg = audioStyles[s] || audioStyles[0];
    narrate([
      celebrate("Fraction Finder!"),
      celebrate("You completed the Fraction Festival!"),
      { text: audioMsg.text, style: audioMsg.style }
    ]);
    return () => stopNarration();
  }, [stars]);

  return (
    <motion.div
      className="reflect-phase"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{ position: 'relative' }}
    >
      <Confetti />

      <motion.div
        className="certificate-card"
        style={{ position: 'relative', zIndex: 1 }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.2 }}
      >
        {/* Badge */}
        <motion.div
          className="cert-badge"
          animate={{ rotate: [0, -8, 8, -4, 4, 0] }}
          transition={{ duration: 1, delay: 0.6 }}
        >
          🏅
        </motion.div>

        <h1 className="cert-title">Fraction Finder!</h1>
        <p className="cert-subtitle">You completed the Fraction Festival! 🎊</p>

        {/* Stars */}
        <div className="world-complete-stars">
          {[0, 1, 2].map(i => (
            <AnimatePresence key={i}>
              {showStars[i] !== undefined && (
                <motion.span
                  className={`world-star ${stars > i ? 'earned' : ''}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: showStars[i] ? [0, 1.4, 1] : 1 }}
                  transition={{ duration: 0.4 }}
                >
                  ⭐
                </motion.span>
              )}
            </AnimatePresence>
          ))}
        </div>

        {/* Message */}
        <motion.p
          style={{
            fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700,
            color: 'var(--gold)', marginBottom: 16,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8 }}
        >
          {messages[Math.min(stars, 3)] || messages[0]}
        </motion.p>

        {/* Stats */}
        <div className="cert-stats">
          <div className="cert-stat">
            <div className="cert-stat-value">{score}</div>
            <div className="cert-stat-label">SCORE</div>
          </div>
          <div className="cert-stat">
            <div className="cert-stat-value">{stars}/3</div>
            <div className="cert-stat-label">STARS</div>
          </div>
        </div>

        {/* Characters cheering */}
        <motion.div
          style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', margin: '16px 0' }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
        >
          {CHARACTERS.map((c, i) => (
            <motion.div
              key={c.name}
              title={c.name}
              style={{
                width: 48, height: 48, borderRadius: '50%',
                background: `linear-gradient(135deg, ${c.color}, ${c.color}88)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.6rem',
                boxShadow: `0 4px 12px ${c.color}55`,
              }}
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 1.2, repeat: Infinity,
                delay: i * 0.18, ease: 'easeInOut',
              }}
            >
              {c.emoji}
            </motion.div>
          ))}
        </motion.div>

        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 20 }}>
          All 6 friends are cheering for you! 🎊
        </p>

        {/* CTA buttons */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <motion.button
            className="btn btn-outline btn-sm"
            onClick={() => window.location.reload()}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
          >
            🔄 Try Again
          </motion.button>
          <motion.button
            className="btn btn-primary btn-sm"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
          >
            Next Lesson ➡️
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
