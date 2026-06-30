import React, { useEffect } from 'react';
import { useSessionStore, PHASE_META, PHASE_ORDER } from '../../store/sessionStore';
import { narrate, stopNarration, say, cheer } from '../../utils/audio';

export default function IntroScreen() {
  const advancePhase = useSessionStore(s => s.advancePhase);

  // We skip the first phase (INTRO) for the journey map display
  const JOURNEY_PHASES = PHASE_ORDER.slice(1).map(p => PHASE_META[p]);

  useEffect(() => {
    narrate([
      say("Lesson 3.1 · Introduction to fractions"),
      cheer("Let's explore fractions!"),
      say("Learn to share fairly, understand numerators and denominators, and discover the secrets of fractions!")
    ]);
    return () => stopNarration();
  }, []);

  return (
    <div className="intro-screen">
      {/* Curriculum badge */}
      <div className="intro-badge">
        ✨  · Grade 3 Maths
      </div>

      {/* Title */}
      <h1 className="intro-title">
        <span style={{ color: 'var(--gold)' }}>Meaning of</span>{' '}
        <span style={{ color: 'var(--coral)' }}>Fractions</span>
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: 4, fontFamily: 'var(--font-display)' }}>
        Lesson 3.1 · Introduction to fractions
      </p>

      {/* Mascot */}
      <div className="mascot-container">
        <div className="mascot">🧑‍🍳</div>
        <div className="speech-bubble">
          Let's explore fractions! 🍕
        </div>
      </div>

      {/* Description */}
      <p className="intro-desc">
        Learn to share fairly, understand numerators and denominators, and discover the secrets of fractions!
      </p>

      {/* Journey map */}
      <div className="intro-journey-map">
        <h3 className="intro-journey-title">Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {JOURNEY_PHASES.map((p, i) => (
            <div key={i} className="intro-journey-step">
              <div className="intro-journey-icon">{p.icon}</div>
              <div className="intro-journey-info">
                <div className="intro-journey-label">{p.label}</div>
                <div className="intro-journey-desc">{p.desc}</div>
              </div>
              {i < JOURNEY_PHASES.length - 1 && <div className="intro-journey-arrow">→</div>}
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <button className="btn btn-primary btn-lg intro-start-btn" onClick={advancePhase} id="start-journey-btn">
        🚀 Begin Your Journey!
      </button>

      {/* Feature cards */}
      <div className="feature-cards">
        <div className="feature-card">
          <div className="feature-card-icon">🎯</div>
          <div className="feature-card-label">Interactive</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">🍕</div>
          <div className="feature-card-label">Fractions</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">✨</div>
          <div className="feature-card-label">Badges & XP</div>
        </div>
      </div>
    </div>
  );
}
