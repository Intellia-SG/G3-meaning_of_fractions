import React from 'react';
import { useSessionStore } from '../../store/sessionStore';
import { BgSymbols } from '../TopNav';
import '../../styles/IntroScreen.css';

export default function IntroScreen() {
  const advancePhase = useSessionStore((s) => s.advancePhase);

  return (
    <div className="intro-wrap select-none fade-in-up">
      <BgSymbols />

      <div className="intro-top-badge">
        ✨ Primary Maths · Grade 3
      </div>

      <h1 className="intro-title">
        <span className="text-white">Meaning of </span>
        <span className="text-orange">Fractions</span>
      </h1>

      <div className="intro-mascot-row">
        <div className="intro-mascot-circle" aria-label="Scholar Zara Mascot">
          🧙‍♀️
        </div>
        <div className="intro-speech-bubble">
          Ready to bring fair sharing to the Kingdom of Kake? 🍕
        </div>
      </div>

      <p className="intro-desc">
        Join <span className="text-yellow">Scholar Zara</span> and the 4 royal guards to master{' '}
        <span className="text-yellow">equal parts</span>,{' '}
        <span className="text-yellow">numerators</span>, and{' '}
        <span className="text-yellow">denominators</span> through real-world kitchen &amp; castle labs!
      </p>

      <div className="journey-card">
        <div className="journey-card-title">YOUR LEARNING JOURNEY</div>
        <div className="journey-steps-container">
          <div className="journey-row">
            <div className="journey-step-item">
              <div
                className="journey-icon-circle"
                style={{ borderColor: 'rgba(192, 132, 252, 0.7)', background: 'rgba(93, 33, 145, 0.45)' }}
              >
                🔍
              </div>
              <div className="journey-text-col">
                <span className="journey-item-title">Wonder</span>
                <span className="journey-item-desc">Spark curiosity</span>
              </div>
            </div>

            <span className="journey-arrow">→</span>

            <div className="journey-step-item">
              <div
                className="journey-icon-circle"
                style={{ borderColor: 'rgba(251, 146, 60, 0.7)', background: 'rgba(154, 52, 18, 0.45)' }}
              >
                📖
              </div>
              <div className="journey-text-col">
                <span className="journey-item-title">Story</span>
                <span className="journey-item-desc">Hear the tale</span>
              </div>
            </div>

            <span className="journey-arrow">→</span>

            <div className="journey-step-item">
              <div
                className="journey-icon-circle"
                style={{ borderColor: 'rgba(56, 189, 248, 0.7)', background: 'rgba(12, 74, 110, 0.45)' }}
              >
                🧪
              </div>
              <div className="journey-text-col">
                <span className="journey-item-title">Simulate</span>
                <span className="journey-item-desc">Explore &amp; build</span>
              </div>
            </div>

            <span className="journey-arrow">→</span>

            <div className="journey-step-item">
              <div
                className="journey-icon-circle"
                style={{ borderColor: 'rgba(74, 222, 128, 0.7)', background: 'rgba(20, 83, 45, 0.45)' }}
              >
                🎮
              </div>
              <div className="journey-text-col">
                <span className="journey-item-title">Practice</span>
                <span className="journey-item-desc">Test your skills</span>
              </div>
            </div>

            <span className="journey-arrow">→</span>

            <div className="journey-step-item">
              <div
                className="journey-icon-circle"
                style={{ borderColor: 'rgba(129, 140, 248, 0.7)', background: 'rgba(49, 46, 129, 0.45)' }}
              >
                📝
              </div>
              <div className="journey-text-col">
                <span className="journey-item-title">Reflect</span>
                <span className="journey-item-desc">What did you learn?</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="intro-ctas">
        <button onClick={advancePhase} id="start-journey-btn" className="btn btn-primary intro-cta-main">
          🚀 Begin Your Journey!
        </button>
      </div>

      <div className="intro-bottom-cards">
        <div className="bottom-card">
          <span className="bottom-card-icon">🍕</span>
          <div className="bottom-card-text">
            <span>Equal Parts</span>
            <span className="bottom-card-sub">Fair sharing</span>
          </div>
        </div>

        <div className="bottom-card">
          <span className="bottom-card-icon">🧪</span>
          <div className="bottom-card-text">
            <span>3 Sim Labs</span>
            <span className="bottom-card-sub">9 real-world tasks</span>
          </div>
        </div>

        <div className="bottom-card">
          <span className="bottom-card-icon">🏆</span>
          <div className="bottom-card-text">
            <span>6 Game Worlds</span>
            <span className="bottom-card-sub">Stars &amp; badges</span>
          </div>
        </div>
      </div>
    </div>
  );
}
