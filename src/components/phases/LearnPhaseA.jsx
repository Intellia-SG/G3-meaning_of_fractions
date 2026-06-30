import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import ShapeCanvas from '../ui/ShapeCanvas';
import { narrate, stopNarration, say, emphasize } from '../../utils/audio';

const steps = [
  {
    text: "When we split something into equal parts, each part has a special name — a fraction!",
    shape: null,
    highlight: null,
  },
  {
    text: "A fraction tells us how many equal parts we're talking about out of the whole thing.",
    shape: { type: 'rectangle', denom: 2, numer: 1 },
    highlight: "2 equal parts → each part is one half (½)",
  },
  {
    text: "Let's look at this rectangle split into four equal parts. Each part is called one quarter.",
    shape: { type: 'rectangle', denom: 4, numer: 1 },
    highlight: "4 equal parts → each part is one quarter (¼)",
  },
  {
    text: "The key word is EQUAL — all the parts must be exactly the same size!",
    shape: { type: 'circle', denom: 3, numer: 2 },
    highlight: "⚠️ EQUAL parts = fair sharing = fractions!",
  },
];

export default function LearnPhaseA() {
  const advancePhase = useSessionStore(state => state.advancePhase);
  const [step, setStep] = useState(0);

  const current = steps[step];
  
  React.useEffect(() => {
    if (step === 3) narrate([emphasize(current.text)]);
    else narrate([say(current.text)]);
    return () => stopNarration();
  }, [current, step]);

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
        color: 'var(--green-light)', letterSpacing: '1px', textTransform: 'uppercase',
        border: '1px solid rgba(67,160,71,0.35)',
      }}>
        Learn A · What is a Fraction? 📖
      </div>

      {/* Progress bar */}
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

      {/* Sarah avatar + speech */}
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
            background: 'linear-gradient(135deg, #43A047, #1B5E20)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2rem', flexShrink: 0,
            boxShadow: '0 4px 20px rgba(67,160,71,0.35)',
          }}>
            👩‍🏫
          </div>
          <div className="speech-bubble">{current.text}</div>
        </motion.div>
      </AnimatePresence>

      {/* Shape visual */}
      <AnimatePresence mode="wait">
        {current.shape && (
          <motion.div
            key={`shape-${step}`}
            className="story-card"
            style={{ padding: '32px', textAlign: 'center' }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.35 }}
          >
            <ShapeCanvas
              shape={current.shape.type}
              denominator={current.shape.denom}
              numerator={current.shape.numer}
              size={180}
            />
            {current.highlight && (
              <motion.div
                className="story-highlight"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <span className="story-highlight-text">{current.highlight}</span>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Equal vs Unequal comparison on step 0 */}
      {step === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', maxWidth: 560 }}
        >
          {[
            { label: '✅ Equal parts', denom: 4, color: 'rgba(67,160,71,0.20)', border: 'var(--green)' },
            { label: '❌ Unequal parts', denom: 1, color: 'rgba(229,57,53,0.15)', border: 'var(--red)' },
          ].map(({ label, denom, color, border }) => (
            <div key={label} style={{
              padding: '16px 20px', borderRadius: 'var(--radius-lg)',
              background: color, border: `2px solid ${border}`,
              textAlign: 'center', minWidth: 160,
            }}>
              <ShapeCanvas shape="rectangle" denominator={denom} numerator={0} size={120} />
              <div style={{ marginTop: 8, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.85rem' }}>{label}</div>
            </div>
          ))}
        </motion.div>
      )}

      <motion.button
        className="btn btn-primary"
        onClick={handleNext}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
      >
        {step < steps.length - 1 ? 'Next →' : 'Got it! 🚀'}
      </motion.button>
    </motion.div>
  );
}
