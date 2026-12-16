import React from 'react';
import '../styles/ProgressMap.css';

export function BgSymbols() {
  const symbols = [
    { text: '½', top: '12%', left: '8%', size: '44px' },
    { text: '¾', top: '24%', left: '86%', size: '38px' },
    { text: '⅓', top: '72%', left: '13%', size: '34px' },
    { text: '¼', top: '80%', left: '78%', size: '42px' },
    { text: '⅖', top: '45%', left: '91%', size: '30px' },
    { text: '⅝', top: '18%', left: '46%', size: '32px' },
    { text: '⅔', top: '62%', left: '52%', size: '30px' },
    { text: '1/4', top: '86%', left: '38%', size: '28px' },
  ];

  return (
    <div className="floating-bg-container" aria-hidden="true">
      {symbols.map((s, idx) => (
        <span
          key={idx}
          className="floating-bg-item"
          style={{
            top: s.top,
            left: s.left,
            fontSize: s.size,
            animationDelay: `${idx * 2.2}s`,
          }}
        >
          {s.text}
        </span>
      ))}
    </div>
  );
}

const PHASES = [
  { key: 'wonder',   num: '01', icon: '🔍', label: 'Wonder'   },
  { key: 'story',    num: '02', icon: '📖', label: 'Story'    },
  { key: 'simulate', num: '03', icon: '🧪', label: 'Simulate' },
  { key: 'play',     num: '04', icon: '🎮', label: 'Practice' },
  { key: 'reflect',  num: '05', icon: '📝', label: 'Reflect'  },
];

export function TopNav({ phase, completed = {}, muted, onToggleMute, onHome, onGoPhase }) {
  return (
    <header className="app-header">
      {/* Home button on the left */}
      <button className="home-btn" onClick={onHome} aria-label="Home">
        <span className="home-icon">🏠</span>
        <span className="home-text">Home</span>
      </button>

      {/* Centered Progress Map and Audio Toggle */}
      <div className="header-progress">
        <nav className="progress-bar-nav" role="navigation" aria-label="Learning journey phases">
          <div className="progress-bar-pill">
            {PHASES.map((p, i) => {
              const isActive = phase === p.key;
              const isCompleted = !!completed[p.key];

              return (
                <React.Fragment key={p.key}>
                  <div
                    className={`step-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
                    onClick={() => onGoPhase && onGoPhase(p.key)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Go to ${p.label} phase`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onGoPhase && onGoPhase(p.key);
                      }
                    }}
                  >
                    <span className={`step-circle ${isCompleted ? 'circle-done' : isActive ? 'circle-active' : 'circle-idle'}`}>
                      {isCompleted ? '✓' : p.num}
                    </span>
                    <span className="step-label">
                      <span className="step-label-icon">{p.icon}</span> {p.label}
                    </span>
                  </div>
                  {i < PHASES.length - 1 && <span className="step-divider">—</span>}
                </React.Fragment>
              );
            })}
          </div>

          <button
            className="audio-btn"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            title={muted ? 'Unmute audio' : 'Mute audio'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </nav>
      </div>
    </header>
  );
}
