import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { useSessionStore } from '../../store/sessionStore';
import { BgSymbols } from '../TopNav';
import { narrate, stopNarration, celebrate } from '../../utils/audio';
import '../../styles/ReflectPhase.css';

const REFLECT_QUESTIONS = [
  {
    q: '1. What MUST be true about every part of a fraction?',
    options: [
      'All parts must be the EXACT same size (equal parts)',
      'One slice can be huge and another slice can be tiny',
      'Fractions can only be used on round pizzas',
    ],
    correct: 0,
  },
  {
    q: '2. In the fraction 3/4, what does the BOTTOM number (4) tell us?',
    options: [
      'The Denominator — how many equal parts the whole is cut into',
      'The Numerator — how many pieces someone ate',
      'How many guards forgot their lunch',
    ],
    correct: 0,
  },
  {
    q: '3. Which fraction gives you a BIGGER slice of the same cake?',
    options: [
      '1/2 — because cutting into 2 equal parts makes larger pieces than 6 parts',
      '1/6 — because 6 is a bigger number than 2',
      'They are always the exact same size',
    ],
    correct: 0,
  },
];

const FRACTION_BADGES = [
  { id: 'equal-parts', icon: '🍕', label: 'Fair Share Hero',    desc: 'Mastered equal vs. unequal parts' },
  { id: 'num-denom',   icon: '🔢', label: 'Top & Bottom Pro',   desc: 'Knows Numerator & Denominator' },
  { id: 'safari',      icon: '🔍', label: 'Real-World Finder',  desc: 'Spotted fractions in food, books & gardens' },
  { id: 'grand-master',icon: '🏆', label: 'Kingdom Champion',   desc: 'Conquered Grade 3 Meaning of Fractions' },
];

export default function ReflectPhase() {
  const { xp, stars, bestStreak, worldResults, audioEnabled, resetProgress, setReflectDone } = useSessionStore();
  const [answers, setAnswers] = useState({});
  const [journal, setJournal] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const narrated = useRef(false);

  const completedWorldsCount = worldResults.filter((r) => r != null && r > 0).length;

  useEffect(() => {
    if (!narrated.current && audioEnabled) {
      narrated.current = true;
      narrate([celebrate('You Did It!')]);
    }
    return () => stopNarration();
  }, [audioEnabled]);

  const handleSelectOption = (qIdx, optIdx) => {
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
    setReflectDone(true);
    if (audioEnabled) {
      narrate([celebrate("Perfect! You're a true Fraction Finder!")]);
    }
    try {
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
    } catch (_) {}
  };

  const handlePlayAgain = () => {
    stopNarration();
    resetProgress();
  };

  if (submitted) {
    return (
      <div className="reflect-wrap select-none">
        <BgSymbols />

        <div className="trophy-card glass-card anim-bounce-in">
          <div className="trophy-icon">🏆</div>
          <h1 className="trophy-title headline">You're a Kingdom Fraction Master!</h1>
          <p className="trophy-sub subheadline" style={{ color: 'var(--gold)' }}>
            Grade 3 Meaning of Fractions Mastery Complete ✅
          </p>

          <div className="trophy-stats">
            <div className="trophy-stat">
              <span className="stat-value number-display">{completedWorldsCount}</span>
              <span className="stat-label label-text">/ 6 Worlds Mastered</span>
            </div>
            <div className="trophy-stat">
              <span className="stat-value number-display">{xp}</span>
              <span className="stat-label label-text">XP Earned ⭐</span>
            </div>
            <div className="trophy-stat">
              <span className="stat-value number-display">{bestStreak}</span>
              <span className="stat-label label-text">Best Streak 🔥</span>
            </div>
          </div>

          <div className="trophy-stars">
            {[...Array(Math.min(Math.max(stars, 1), 18))].map((_, i) => (
              <span key={i} style={{ fontSize: '1.3rem' }} className="anim-bounce-in">⭐</span>
            ))}
          </div>

          <div className="trophy-badges">
            <p className="label-text" style={{ color: 'var(--text-muted)', textAlign: 'center', marginBottom: 8 }}>
              Badges Unlocked
            </p>
            <div className="badge-list">
              {FRACTION_BADGES.map((b) => (
                <div key={b.id} className="badge-pill">
                  <span style={{ fontSize: '1.4rem' }}>{b.icon}</span>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                    <span style={{ fontWeight: 800, color: '#ffffff' }}>{b.label}</span>
                    <span className="badge-desc label-text">{b.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="trophy-actions">
            <button className="btn btn-primary" onClick={handlePlayAgain}>
              🔄 Play Again
            </button>
            <button className="btn btn-outline" onClick={handlePlayAgain}>
              🏠 Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="reflect-wrap select-none">
      <BgSymbols />

      <div className="reflect-card glass-card anim-slide-up">
        <div className="reflect-header">
          <span className="reflect-badge">📓 Learning Reflection &amp; Scorecard</span>
          <h2 className="reflect-title subheadline">Reflect on Your Fraction Journey</h2>
        </div>

        <div className="mascot-row-wrap mascot-sm">
          <div className="mascot-avatar-circle">🧙‍♀️</div>
          <div className="mascot-speech-bubble anim-fade-in">
            Let's check your key fraction takeaways from the Kingdom of Kake and review your scorecard!
          </div>
        </div>

        <div className="reflect-takeaways">
          <h3 className="reflect-takeaways-title">📌 Key Fraction Takeaways</h3>
          <ul className="takeaways-list">
            <li>
              <span className="takeaway-icon">🍕</span>
              <span><strong>Equal Parts:</strong> A fraction describes <strong>equal parts</strong> of a whole — every slice or piece must be the exact same size!</span>
            </li>
            <li>
              <span className="takeaway-icon">🔢</span>
              <span><strong>Denominator (Bottom):</strong> Tells us how many <strong>total equal parts</strong> the whole is split into.</span>
            </li>
            <li>
              <span className="takeaway-icon">✏️</span>
              <span><strong>Numerator (Top):</strong> Tells us how many parts we are counting, shading, or taking.</span>
            </li>
            <li>
              <span className="takeaway-icon">⚖️</span>
              <span><strong>Piece Size Rule:</strong> Cutting into more equal parts makes <strong>each piece smaller</strong> (so ½ &gt; ¼ &gt; ⅛).</span>
            </li>
          </ul>
        </div>

        <div className="reflect-quiz-container">
          <p className="body-text" style={{ color: 'var(--gold)', fontWeight: 800 }}>
            🧠 Fraction Concept Reflection Check:
          </p>
          {REFLECT_QUESTIONS.map((qObj, qIdx) => (
            <div key={qIdx} className="reflect-q-item">
              <p className="reflect-q-text">{qObj.q}</p>
              <div className="reflect-opt-row">
                {qObj.options.map((opt, oIdx) => {
                  const isSelected = answers[qIdx] === oIdx;
                  const isWrong = isSelected && oIdx !== qObj.correct;
                  return (
                    <button
                      key={oIdx}
                      className={`reflect-opt-btn ${isSelected ? (isWrong ? 'wrong' : 'selected') : ''}`}
                      onClick={() => handleSelectOption(qIdx, oIdx)}
                    >
                      <span>{isSelected ? (isWrong ? '✗ ' : '✓ ') : ''}{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="reflect-journal">
          <label className="reflect-label body-text" htmlFor="journal-input">
            Write one fraction rule or real-world example you mastered today:
          </label>
          <textarea
            id="journal-input"
            className="reflect-textarea"
            placeholder="e.g. A fraction needs equal parts! Bottom = total equal parts, Top = parts we take!"
            value={journal}
            onChange={(e) => setJournal(e.target.value)}
            rows={2}
            aria-label="Learning journal entry"
          />

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
            <span style={{ fontSize: '0.8rem', color: '#a0a0b8', alignSelf: 'center' }}>Quick insert:</span>
            {[
              'Every part of a fraction must be equal!',
              'Denominator (bottom) = total equal parts',
              'Numerator (top) = parts we count',
              'More slices means each slice is smaller (1/2 > 1/4)',
            ].map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setJournal(ex)}
                className="quick-insert-btn"
              >
                ✨ {ex}
              </button>
            ))}
          </div>
        </div>

        <div className="reflect-stats">
          <div className="reflect-stat-pill">⭐ {xp} XP Earned</div>
          <div className="reflect-stat-pill">✅ {completedWorldsCount}/6 Worlds Mastered</div>
          <div className="reflect-stat-pill">🔥 Best Streak: {bestStreak}</div>
        </div>

        <div className="reflect-actions">
          <button className="btn btn-primary btn-lg" onClick={handleSubmit}>
            🌟 Submit Reflection &amp; View Trophy Scorecard!
          </button>
        </div>
      </div>
    </div>
  );
}
