import React, { useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSessionStore, PHASE_ORDER, PHASE_META, PHASES } from '../../store/sessionStore';

export default function PhaseLayout({ children }) {
  const { currentPhase, phaseIndex, audioEnabled, setAudioEnabled } = useSessionStore();
  const showJourney = currentPhase !== PHASES.INTRO;

  const toggleAudio = useCallback(() => {
    const newState = !audioEnabled;
    setAudioEnabled(newState);
    if (!newState) {
      import('../../utils/audio').then(m => m.stopNarration());
    }
  }, [audioEnabled, setAudioEnabled]);

  const goHome = useCallback(() => {
    // Reset to Intro phase
    useSessionStore.setState({ currentPhase: PHASES.INTRO, phaseIndex: 0 });
  }, []);

  return (
    <>
      <div className="floating-numbers" aria-hidden="true">
        {['½', '¾', '⅓', '⅔', '¼', '⅗'].map((f, i) => (
          <div key={f} className="floating-number" style={{
            left: `${[8, 85, 18, 72, 4, 92][i]}%`,
            animationDelay: `${i * 3.5}s`,
          }}>{f}</div>
        ))}
      </div>
      
      <div className="app-container">
        {/* Audio Toggle */}
        <button className="audio-toggle-btn" onClick={toggleAudio} title={audioEnabled ? 'Mute' : 'Unmute'}>
          {audioEnabled ? '🔊' : '🔇'}
        </button>

        {/* Home Button */}
        {showJourney && (
          <button className="home-btn" onClick={goHome}>
            🏠 Home
          </button>
        )}

        {/* Journey Progress Bar */}
        {showJourney && (
          <div className="journey-bar">
            {PHASE_ORDER.slice(1).map((phase, i) => {
              const stepPhaseIndex = i + 1; // wonder=1, story=2, etc.
              const isActive = phaseIndex === stepPhaseIndex;
              const isCompleted = phaseIndex > stepPhaseIndex;
              const meta = PHASE_META[phase];
              
              return (
                <div key={i} className="journey-step-wrapper" style={{ display: 'flex', alignItems: 'center' }}>
                  <div className={`journey-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                    <div className="journey-step-dot">{isCompleted ? '✓' : meta.icon}</div>
                    <div className="journey-step-label">{meta.label}</div>
                  </div>
                  {i < PHASE_ORDER.length - 2 && (
                    <div className={`journey-connector ${phaseIndex > stepPhaseIndex ? 'filled' : ''}`} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Phase Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPhase}
            style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}
