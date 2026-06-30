import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import FractionBar from '../ui/FractionBar';
import ShapeCanvas from '../ui/ShapeCanvas';
import { narrate, stopNarration, say } from '../../utils/audio';

const steps = [
  {
    text: "Every fraction has two numbers, and I'm going to tell you about them!",
    highlight: null,
    highlightPart: null,
  },
  {
    text: "The number on the BOTTOM is called the denominator. It tells us how many equal parts the whole is split into.",
    highlight: "denominator = total equal parts (bottom)",
    highlightPart: 'denominator',
  },
  {
    text: "The number on the TOP is called the numerator. It tells us how many parts we're counting.",
    highlight: "numerator = parts we have (top)",
    highlightPart: 'numerator',
  },
  {
    text: "So in the fraction ¾ — the denominator is 4 (split into 4 parts) and the numerator is 3 (we have 3 of them)!",
    highlight: "3 shaded parts out of 4 total = ¾",
    highlightPart: null,
  },
];

export default function LearnPhaseB() {
  const advancePhase = useSessionStore(state => state.advancePhase);
  const [step, setStep] = useState(0);

  const current = steps[step];

  React.useEffect(() => {
    narrate([say(current.text)]);
    return () => stopNarration();
  }, [current]);

  const handleNext = () => {
    if (step < steps.length - 1) setStep(step + 1);
    else advancePhase();
  };

  const current = steps[step];
  const progress = ((step + 1) / steps.length) * 100;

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
        color: '#7c5cbf', letterSpacing: '1px', textTransform: 'uppercase',
        border: '1px solid rgba(124,92,191,0.35)',
      }}>
        Learn B · Numerator & Denominator 🔢
      </div>

      {/* Progress */}
      <div className="story-progress" style={{ maxWidth: 650 }}>
        <div className="story-progress-bar">
          <motion.div
            className="story-progress-fill"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <span className="story-progress-label">{step + 1} / {steps.length}</span>
      </div>

      {/* Priya avatar + speech */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`speech-${step}`}
          className="mascot-container"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.3 }}
        >
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'linear-gradient(135deg, #26C6DA, #00838F)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2rem', flexShrink: 0,
            boxShadow: '0 4px 20px rgba(38,198,218,0.35)',
          }}>
            👩‍🔬
          </div>
          <div className="speech-bubble">{current.text}</div>
        </motion.div>
      </AnimatePresence>

      {/* Fraction bar + shape */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`visual-${step}`}
          className="story-card"
          style={{ padding: '32px', textAlign: 'center', maxWidth: 560 }}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ duration: 0.3 }}
        >
          {/* Colour-coded labels */}
          {step >= 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginBottom: 16 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.8rem',
                  color: 'var(--color-numerator)', textTransform: 'uppercase', letterSpacing: '1px',
                }}>
                  ↑ Numerator
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>parts we have</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.8rem',
                  color: 'var(--color-denominator)', textTransform: 'uppercase', letterSpacing: '1px',
                }}>
                  ↓ Denominator
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>total equal parts</div>
              </div>
            </div>
          )}

          <FractionBar numerator={3} denominator={4} highlightPart={current.highlightPart} />

          {/* Shape visual on last step */}
          {step === steps.length - 1 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              style={{ marginTop: 24 }}
            >
              <ShapeCanvas shape="circle" denominator={4} numerator={3} size={160} />
            </motion.div>
          )}

          {current.highlight && (
            <motion.div
              className="story-highlight"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              style={{ marginTop: 16 }}
            >
              <span className="story-highlight-text">{current.highlight}</span>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      <motion.button
        className="btn btn-primary"
        onClick={handleNext}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
      >
        {step < steps.length - 1 ? 'Next →' : 'Ready to Match! 🧩'}
      </motion.button>
    </motion.div>
  );
}
