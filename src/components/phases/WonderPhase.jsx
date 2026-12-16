import React, { useState, useEffect } from 'react';
import { useSessionStore } from '../../store/sessionStore';
import { BgSymbols } from '../TopNav';
import { narrate, stopNarration, say, ask, emphasize } from '../../utils/audio';
import '../../styles/WonderPhase.css';

const UNEQUAL_GUARDS = [
  { name: 'Mike',  emoji: '😤', startDeg: 0,   endDeg: 180, color: '#ef4444', note: 'Huge half!' },
  { name: 'Priya', emoji: '😢', startDeg: 180, endDeg: 210, color: '#f59e0b', note: 'Tiny sliver!' },
  { name: 'Lucas', emoji: '😕', startDeg: 210, endDeg: 300, color: '#38bdf8', note: 'Medium piece' },
  { name: 'Aisha', emoji: '😒', startDeg: 300, endDeg: 360, color: '#a855f7', note: 'Smaller slice' },
];

const EQUAL_GUARDS = [
  { name: 'Mike',  emoji: '😄', startDeg: 0,   endDeg: 90,  color: '#4ade80', note: 'Exact ¼!' },
  { name: 'Priya', emoji: '🥳', startDeg: 90,  endDeg: 180, color: '#22c55e', note: 'Exact ¼!' },
  { name: 'Lucas', emoji: '😁', startDeg: 180, endDeg: 270, color: '#10b981', note: 'Exact ¼!' },
  { name: 'Aisha', emoji: '🤩', startDeg: 270, endDeg: 360, color: '#34d399', note: 'Exact ¼!' },
];

function polarToXY(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function wedgePath(cx, cy, r, startDeg, endDeg) {
  const [x1, y1] = polarToXY(cx, cy, r, startDeg);
  const [x2, y2] = polarToXY(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx},${cy} L ${x1.toFixed(2)},${y1.toFixed(2)} A ${r},${r} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;
}

export default function WonderPhase() {
  const advancePhase = useSessionStore((s) => s.advancePhase);
  const audioEnabled = useSessionStore((s) => s.audioEnabled);
  const [isFair, setIsFair] = useState(false);

  useEffect(() => {
    if (audioEnabled) {
      narrate([
        say('Something is very wrong in the Kingdom of Kake…'),
        say('The King tried to share a giant pizza with his 4 royal guards — but something went terribly wrong.'),
        ask('Why is everyone getting different amounts?'),
      ]);
    }
    return () => stopNarration();
  }, [audioEnabled]);

  const handleToggleFair = () => {
    const next = !isFair;
    setIsFair(next);
    if (audioEnabled) {
      if (next) {
        narrate([emphasize('What if we could split ANYTHING perfectly equally?')]);
      } else {
        narrate([say("Mike got a HUGE slice. Priya got a TINY sliver. Lucas and Aisha got something in between. They're all getting different amounts!")]);
      }
    }
  };

  const guards = isFair ? EQUAL_GUARDS : UNEQUAL_GUARDS;

  return (
    <div className="wonder-wrap select-none">
      <BgSymbols />

      <div className="wonder-content fade-in-up">
        <div className="wonder-card glass-card">
          <div className="phase-band phase-band--wonder" />

          <h2 className="wonder-title">
            Why Are the Royal Guards Furious?
          </h2>

          <div className="wonder-number-display">
            <div className="wonder-num">
              {isFair ? '✅ 4 Equal Slices — Everyone Gets ¼!' : '❌ 4 Unequal Slices — Totally Unfair!'}
            </div>
          </div>

          {/* Interactive Pizza Visual Stage using real Pizza image + SVG cut lines */}
          <div className="wonder-pizza-stage">
            <svg width="176" height="176" viewBox="0 0 200 200" style={{ flexShrink: 0 }} aria-label="Pizza cut into 4 pieces">
              <defs>
                <clipPath id="wonderPizzaClip">
                  <circle cx="100" cy="100" r="88" />
                </clipPath>
              </defs>
              <image
                href="/assets/images/sim_pizza_top.jpg"
                x="6"
                y="6"
                width="188"
                height="188"
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#wonderPizzaClip)"
              />
              {guards.map((g) => {
                const midDeg = (g.startDeg + g.endDeg) / 2;
                const [lx, ly] = polarToXY(100, 100, 52, midDeg);
                return (
                  <g key={g.name}>
                    <path
                      d={wedgePath(100, 100, 88, g.startDeg, g.endDeg)}
                      fill={isFair ? 'rgba(74, 222, 128, 0.14)' : 'rgba(239, 68, 68, 0.16)'}
                      stroke="#0f0a2a"
                      strokeWidth="4"
                    />
                    <circle cx={lx} cy={ly} r="14" fill="rgba(10, 8, 32, 0.85)" stroke={g.color} strokeWidth="2" />
                    <text x={lx} y={ly + 4} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="900">
                      {g.name[0]}
                    </text>
                  </g>
                );
              })}
              <circle cx="100" cy="100" r="88" fill="none" stroke={isFair ? '#4ade80' : '#f87171'} strokeWidth="4" />
            </svg>

            <div className="wonder-guards-list">
              {guards.map((g) => (
                <div key={g.name} className={`wonder-guard-pill ${isFair ? 'fair' : 'unfair'}`}>
                  <span style={{ fontSize: '1.3rem', lineHeight: 1 }}>{g.emoji}</span>
                  <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                    <span style={{ color: '#fff', fontSize: '0.88rem' }}>{g.name}</span>
                    <span style={{ color: isFair ? '#86efac' : '#fca5a5', fontSize: '0.76rem' }}>{g.note}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="wonder-question-card">
            <p className="wonder-q">
              The King tried to share <span className="wonder-highlight">1 whole pizza</span> with his 4 guards,
              but cut wildly without measuring! How can we split anything into{' '}
              <span className="wonder-highlight">perfectly equal parts</span>?
            </p>
          </div>

          <div className="wonder-cta-row">
            <button onClick={handleToggleFair} className="btn btn-outline btn-sm">
              {isFair ? '👑 Show Messy Cut' : '✨ Try Equal Slices'}
            </button>
            <button onClick={advancePhase} className="btn btn-primary">
              <span>Explore the Story</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
