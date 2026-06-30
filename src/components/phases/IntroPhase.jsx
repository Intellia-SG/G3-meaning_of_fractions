import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';

const CHARACTER_EMOJI = {
  John:  '🧑‍🎤',
  Sarah: '👩‍🏫',
  Mike:  '🧑‍🍳',
  Aisha: '👩‍🎨',
  Lucas: '🧑‍🏆',
  Priya: '👩‍🔬',
};

const CHARACTER_COLOR = {
  John:  '#5C6BC0',
  Sarah: '#43A047',
  Mike:  '#FF7043',
  Aisha: '#AB47BC',
  Lucas: '#FFA726',
  Priya: '#26C6DA',
};

export default function IntroPhase() {
  const advancePhase = useSessionStore(state => state.advancePhase);

  const journeySteps = [
    { icon: '🤔', label: 'Wonder',   desc: 'Discover the problem' },
    { icon: '📖', label: 'Learn',    desc: '3 core concepts' },
    { icon: '🧪', label: 'Simulate', desc: '3 hands-on labs' },
    { icon: '🎯', label: 'Practice', desc: '10 quiz questions' },
    { icon: '🏅', label: 'Celebrate',desc: 'Earn your badge' },
  ];

  return (
    <motion.div
      className="intro-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="intro-badge"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        Step 1 of 10 · Fraction Festival
      </motion.div>

      <motion.h1
        className="intro-title"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        The Fraction Festival 🎉
      </motion.h1>

      <motion.p
        className="intro-desc"
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        Join John and his friends as they discover the meaning of fractions while setting up their school's International Food Festival!
      </motion.p>

      {/* Characters row */}
      <motion.div
        className="intro-characters"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        {Object.entries(CHARACTER_EMOJI).map(([name, emoji]) => (
          <div
            key={name}
            className="intro-character-chip"
            style={{ borderColor: CHARACTER_COLOR[name] + '55' }}
          >
            <span className="intro-character-emoji">{emoji}</span>
            <span>{name}</span>
          </div>
        ))}
      </motion.div>

      {/* Speech from John */}
      <motion.div
        className="mascot-container"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div style={{
          width: 64, height: 64, borderRadius: '50%',
          background: `linear-gradient(135deg, ${CHARACTER_COLOR.John}, #3949AB)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2rem', boxShadow: '0 4px 20px rgba(92,107,192,0.4)',
          flexShrink: 0
        }}>
          {CHARACTER_EMOJI.John}
        </div>
        <div className="speech-bubble">
          Hey there! I'm John. My friends and I are setting up the Fraction Festival — and we need your help! Are you ready to discover fractions?
        </div>
      </motion.div>

      {/* Journey map */}
      <motion.div
        className="intro-journey-map"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <div className="intro-journey-title">Your Journey</div>
        <div className="intro-journey-steps">
          {journeySteps.map((s, i) => (
            <React.Fragment key={s.label}>
              <div className="intro-journey-step">
                <div className="intro-journey-icon">{s.icon}</div>
                <div className="intro-journey-info">
                  <div className="intro-journey-label">{s.label}</div>
                  <div className="intro-journey-desc">{s.desc}</div>
                </div>
              </div>
              {i < journeySteps.length - 1 && <div className="intro-journey-arrow">›</div>}
            </React.Fragment>
          ))}
        </div>
      </motion.div>

      <motion.button
        className="btn btn-primary intro-start-btn btn-lg"
        onClick={advancePhase}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.7 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.97 }}
      >
        Join the Festival! 🎉
      </motion.button>
    </motion.div>
  );
}
