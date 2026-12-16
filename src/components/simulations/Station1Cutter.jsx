import React, { useState, useEffect } from 'react';
import { narrate, cheer } from '../../utils/audio';

const GUARDS = [
  { name: 'Mike',  emoji: '🧑‍🍳', color: '#fb923c' },
  { name: 'Priya', emoji: '👩‍🔬', color: '#38bdf8' },
  { name: 'Lucas', emoji: '🧑‍🏆', color: '#facc15' },
  { name: 'Aisha', emoji: '👩‍🎨', color: '#c084fc' },
  { name: 'Zara',  emoji: '🧙‍♀️', color: '#4ade80' },
  { name: 'John',  emoji: '🧑‍🎤', color: '#f472b6' },
  { name: 'Sarah', emoji: '👩‍🏫', color: '#60a5fa' },
  { name: 'King',  emoji: '👑',   color: '#fbbf24' },
];

const UNEQUAL_ANGLES = {
  2: [240, 120],
  3: [190, 60, 110],
  4: [165, 45, 95, 55],
  6: [120, 35, 75, 40, 60, 30],
  8: [95, 25, 55, 30, 50, 25, 45, 35],
};

const UNEQUAL_WIDTHS = {
  2: [0.68, 0.32],
  3: [0.54, 0.18, 0.28],
  4: [0.42, 0.14, 0.27, 0.17],
  5: [0.34, 0.12, 0.24, 0.14, 0.16],
  6: [0.30, 0.10, 0.22, 0.12, 0.16, 0.10],
  8: [0.24, 0.08, 0.18, 0.09, 0.15, 0.08, 0.11, 0.07],
};

function polarToXY(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function wedgePath(cx, cy, r, startDeg, endDeg) {
  if (endDeg - startDeg >= 359.9) {
    return `M ${cx},${cy - r} A ${r},${r} 0 1 1 ${cx - 0.01},${cy - r} Z`;
  }
  const [x1, y1] = polarToXY(cx, cy, r, startDeg);
  const [x2, y2] = polarToXY(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx},${cy} L ${x1.toFixed(2)},${y1.toFixed(2)} A ${r},${r} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;
}

export default function Station1Cutter({ actIdx, onCompleteActivity, audioEnabled }) {
  // Activity 0: Royal Guard Pizza Feast | Activity 1: Royal Chocolate Bar | Activity 2: Festival Ribbon
  const [parts, setParts] = useState(4);
  const [equalMode, setEqualMode] = useState(true);
  const [selectedPiece, setSelectedPiece] = useState(0);
  const [quizChoice, setQuizChoice] = useState(null);
  const [testedValues, setTestedValues] = useState(() => new Set([4]));

  useEffect(() => {
    setParts(actIdx === 2 ? 3 : 4);
    setEqualMode(true);
    setSelectedPiece(0);
    setQuizChoice(null);
    setTestedValues(new Set([actIdx === 2 ? 3 : 4]));
  }, [actIdx]);

  const handleSetParts = (n) => {
    setParts(n);
    setSelectedPiece(0);
    const next = new Set([...testedValues, n]);
    setTestedValues(next);
    if (equalMode && next.size >= 3) {
      onCompleteActivity(`s1-${actIdx}`);
    }
  };

  const handleToggleMode = (isEq) => {
    setEqualMode(isEq);
    setSelectedPiece(0);
    if (audioEnabled) {
      if (!isEq) {
        narrate([cheer("Uh oh! Those parts aren't the same size — that's NOT a fair fraction!")]);
      } else {
        narrate([cheer('Every part is the exact same size! Now it is a real fraction!')]);
      }
    }
  };

  const handleQuizPick = (opt) => {
    setQuizChoice(opt);
    const isRight =
      (actIdx === 0 && opt === '1/2') ||
      (actIdx === 1 && opt === '1/2') ||
      (actIdx === 2 && opt === '1/3');
    if (isRight) {
      onCompleteActivity(`s1-${actIdx}`);
      if (audioEnabled) {
        narrate([cheer('More slices means each slice gets smaller! That is the secret of fractions — the bigger the denominator, the smaller each piece.')]);
      }
    }
  };

  const allowedCounts = actIdx === 2 ? [2, 3, 4, 5, 6] : [2, 3, 4, 6, 8];

  // Build slice geometry for Pizza (actIdx === 0)
  const pizzaSlices = (() => {
    const angles = equalMode
      ? Array.from({ length: parts }, () => 360 / parts)
      : (UNEQUAL_ANGLES[parts] || UNEQUAL_ANGLES[4]);
    let acc = 0;
    return angles.map((span, i) => {
      const start = acc;
      acc += span;
      return { idx: i, start, end: acc, span };
    });
  })();

  // Build piece geometry for Chocolate (actIdx === 1) or Ribbon (actIdx === 2)
  const barPieces = (() => {
    const fracs = equalMode
      ? Array.from({ length: parts }, () => 1 / parts)
      : (UNEQUAL_WIDTHS[parts] || UNEQUAL_WIDTHS[4]);
    let acc = 0;
    return fracs.map((w, i) => {
      const start = acc;
      acc += w;
      return { idx: i, start, width: w };
    });
  })();

  const activePieceLabel = equalMode ? `1/${parts}` : 'Not equal!';

  return (
    <div className="sim-lab-grid">
      {/* LEFT: Huge Interactive Canvas */}
      <div className="sim-canvas-panel">
        {/* Telemetry HUD */}
        <div className="sim-hud-strip">
          <div className="sim-hud-tile highlight-cyan">
            <span className="sim-hud-label">Total Parts (Bottom):</span>
            <span className="sim-hud-value">{parts}</span>
          </div>
          <div className="sim-hud-tile highlight-gold">
            <span className="sim-hud-label">1 Guard's Share:</span>
            <span className="sim-hud-value">{activePieceLabel}</span>
          </div>
          <div className={`sim-hud-tile ${equalMode ? 'highlight-green' : 'highlight-red'}`}>
            <span className="sim-hud-label">Fair Fraction?</span>
            <span className="sim-hud-value">{equalMode ? '✅ Equal' : '❌ Unequal'}</span>
          </div>
        </div>

        {/* Interactive Stage */}
        <div className="sim-svg-stage">
          {actIdx === 0 && (
            <svg viewBox="0 0 720 400" className="sim-svg-canvas" preserveAspectRatio="xMidYMid meet">
              <defs>
                <clipPath id="s1PizzaClip">
                  <circle cx="235" cy="200" r="154" />
                </clipPath>
              </defs>

              {/* Wooden Serving Peel */}
              <circle cx="235" cy="200" r="168" fill="#5c3a1e" stroke="#926033" strokeWidth="5" />
              <rect x="215" y="352" width="40" height="44" rx="12" fill="#5c3a1e" stroke="#926033" strokeWidth="3" />

              {/* Real Illustrated Pizza Image */}
              <image
                href="/assets/images/sim_pizza_top.jpg"
                x="62"
                y="27"
                width="346"
                height="346"
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#s1PizzaClip)"
              />

              {/* Interactive Slice Overlays */}
              {pizzaSlices.map((s) => {
                const isSel = selectedPiece === s.idx;
                const mid = (s.start + s.end) / 2;
                const [lx, ly] = polarToXY(235, 200, 96, mid);
                const [ox, oy] = isSel ? polarToXY(0, 0, 12, mid) : [0, 0];
                return (
                  <g
                    key={s.idx}
                    transform={`translate(${ox}, ${oy})`}
                    onClick={() => setSelectedPiece(s.idx)}
                    style={{ cursor: 'pointer' }}
                  >
                    <path
                      d={wedgePath(235, 200, 154, s.start, s.end)}
                      fill={isSel ? (equalMode ? 'rgba(251, 191, 36, 0.34)' : 'rgba(239, 68, 68, 0.34)') : 'rgba(10, 8, 30, 0.14)'}
                      stroke={isSel ? (equalMode ? '#fde047' : '#f87171') : '#0b0824'}
                      strokeWidth={isSel ? '5' : '3.5'}
                    />
                    <circle
                      cx={lx}
                      cy={ly}
                      r="22"
                      fill={isSel ? (equalMode ? '#f59e0b' : '#ef4444') : 'rgba(12, 10, 36, 0.84)'}
                      stroke={equalMode ? '#fbbf24' : '#f87171'}
                      strokeWidth="2"
                    />
                    <text
                      x={lx}
                      y={ly + 6}
                      textAnchor="middle"
                      fill={isSel && equalMode ? '#18181b' : '#ffffff'}
                      fontSize="16"
                      fontWeight="900"
                    >
                      {equalMode ? `1/${parts}` : `${Math.round((s.span / 360) * 100)}%`}
                    </text>
                  </g>
                );
              })}

              {/* Guard Plate on Right */}
              <g transform="translate(455, 42)">
                <rect x="0" y="0" width="242" height="316" rx="20" fill="rgba(15, 23, 42, 0.9)" stroke={equalMode ? '#4ade80' : '#f87171'} strokeWidth="2" />
                <text x="121" y="34" fill="#fde047" fontSize="18" fontWeight="900" textAnchor="middle">
                  {GUARDS[selectedPiece % GUARDS.length].emoji} {GUARDS[selectedPiece % GUARDS.length].name}'s Plate
                </text>

                {/* Plate circle */}
                <circle cx="121" cy="148" r="82" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="6" />
                <circle cx="121" cy="148" r="64" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />

                {/* Guard's single slice preview */}
                <path
                  d={wedgePath(121, 148, 60, -pizzaSlices[selectedPiece]?.span / 2 || -45, pizzaSlices[selectedPiece]?.span / 2 || 45)}
                  fill="#fb923c"
                  stroke="#9a3412"
                  strokeWidth="3"
                />

                <rect x="22" y="246" width="198" height="52" rx="14" fill={equalMode ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'} stroke={equalMode ? '#4ade80' : '#f87171'} strokeWidth="1.5" />
                <text x="121" y="270" fill="#ffffff" fontSize="16" fontWeight="900" textAnchor="middle">
                  {equalMode ? `Fair share: 1 out of ${parts}` : 'Unfair! Sizes differ!'}
                </text>
                <text x="121" y="290" fill={equalMode ? '#86efac' : '#fca5a5'} fontSize="14" fontWeight="800" textAnchor="middle">
                  {equalMode ? `Fraction = 1/${parts}` : 'Not a valid fraction'}
                </text>
              </g>
            </svg>
          )}

          {actIdx === 1 && (
            <svg viewBox="0 0 720 400" className="sim-svg-canvas" preserveAspectRatio="xMidYMid meet">
              <defs>
                <clipPath id="s1ChocClip">
                  <rect x="64" y="88" width="592" height="174" rx="14" />
                </clipPath>
              </defs>

              {/* Wooden Table Tray */}
              <rect x="44" y="64" width="632" height="222" rx="24" fill="#2c1810" stroke="#78350f" strokeWidth="4" />

              {/* Real Illustrated Chocolate Bar */}
              <image
                href="/assets/images/sim_chocolate_bar.jpg"
                x="4"
                y="0"
                width="712"
                height="350"
                preserveAspectRatio="xMidYMid meet"
                clipPath="url(#s1ChocClip)"
              />

              {/* Interactive Snap Grooves */}
              {barPieces.map((p) => {
                const barX = 96;
                const barW = 550;
                const px = barX + p.start * barW;
                const pw = p.width * barW;
                const isSel = selectedPiece === p.idx;
                return (
                  <g
                    key={p.idx}
                    onClick={() => setSelectedPiece(p.idx)}
                    style={{ cursor: 'pointer' }}
                  >
                    <rect
                      x={px}
                      y={isSel ? 78 : 88}
                      width={pw}
                      height="174"
                      fill={isSel ? (equalMode ? 'rgba(251, 191, 36, 0.35)' : 'rgba(239, 68, 68, 0.35)') : 'rgba(0,0,0,0.08)'}
                      stroke={isSel ? '#fde047' : '#1c0f08'}
                      strokeWidth={isSel ? '4.5' : '3.5'}
                      rx="4"
                    />
                    <rect
                      x={px + pw / 2 - 22}
                      y={isSel ? 148 : 158}
                      width="44"
                      height="32"
                      rx="10"
                      fill="rgba(10, 8, 32, 0.85)"
                      stroke={equalMode ? '#fbbf24' : '#f87171'}
                      strokeWidth="2"
                    />
                    <text
                      x={px + pw / 2}
                      y={isSel ? 170 : 180}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="15"
                      fontWeight="900"
                    >
                      {equalMode ? `1/${parts}` : `${Math.round(p.width * 100)}%`}
                    </text>
                  </g>
                );
              })}

              {/* Friends Sharing Row Below */}
              <g transform="translate(44, 304)">
                <rect x="0" y="0" width="632" height="72" rx="16" fill="rgba(15, 23, 42, 0.9)" stroke={equalMode ? '#4ade80' : '#f87171'} strokeWidth="2" />
                <text x="316" y="28" textAnchor="middle" fill="#fde047" fontSize="17" fontWeight="900">
                  {equalMode
                    ? `Sharing 1 whole bar fairly with ${parts} friends → Each piece is 1/${parts}`
                    : `Messy Snap! ${GUARDS[0].name} got ${Math.round(barPieces[0].width * 100)}% while ${GUARDS[1].name} got only ${Math.round(barPieces[1].width * 100)}%`}
                </text>
                <text x="316" y="54" textAnchor="middle" fill="#cbd5e1" fontSize="15" fontWeight="800">
                  Tap any piece above to inspect {GUARDS[selectedPiece % GUARDS.length].emoji} {GUARDS[selectedPiece % GUARDS.length].name}'s share!
                </text>
              </g>
            </svg>
          )}

          {actIdx === 2 && (
            <svg viewBox="0 0 720 400" className="sim-svg-canvas" preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="royalRibbon" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#ec4899" />
                  <stop offset="50%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>

              <text x="360" y="52" textAnchor="middle" fill="#fde047" fontSize="20" fontWeight="900">
                1 Whole Royal Castle Ribbon (1 Meter)
              </text>

              {/* Ribbon pieces */}
              {barPieces.map((p) => {
                const rx = 60 + p.start * 600;
                const rw = p.width * 600;
                const isSel = selectedPiece === p.idx;
                return (
                  <g key={p.idx} onClick={() => setSelectedPiece(p.idx)} style={{ cursor: 'pointer' }}>
                    <rect
                      x={rx + 2}
                      y={isSel ? 84 : 96}
                      width={Math.max(10, rw - 4)}
                      height="94"
                      rx="10"
                      fill="url(#royalRibbon)"
                      stroke={isSel ? '#fde047' : '#ffffff'}
                      strokeWidth={isSel ? '4.5' : '2'}
                    />
                    <text
                      x={rx + rw / 2}
                      y={isSel ? 138 : 150}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="20"
                      fontWeight="900"
                    >
                      {equalMode ? `1/${parts}` : `${Math.round(p.width * 100)} cm`}
                    </text>
                    {p.idx > 0 && (
                      <text x={rx} y="78" textAnchor="middle" fontSize="22">✂️</text>
                    )}
                  </g>
                );
              })}

              {/* Calibrated Ruler Below */}
              <rect x="60" y="218" width="600" height="58" rx="12" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
              {Array.from({ length: parts + 1 }).map((_, i) => {
                const tx = equalMode
                  ? 60 + (i / parts) * 600
                  : 60 + (i === 0 ? 0 : i === parts ? 600 : barPieces[i].start * 600);
                return (
                  <g key={i}>
                    <line x1={tx} y1="218" x2={tx} y2="242" stroke="#38bdf8" strokeWidth="3" />
                    <text x={tx} y="264" textAnchor="middle" fill="#f8fafc" fontSize="15" fontWeight="900">
                      {equalMode ? (i === 0 ? '0' : `${i}/${parts}`) : (i === 0 ? '0' : i === parts ? '100' : '')}
                    </text>
                  </g>
                );
              })}

              <rect x="60" y="302" width="600" height="66" rx="16" fill="rgba(15,23,42,0.9)" stroke={equalMode ? '#4ade80' : '#f87171'} strokeWidth="2" />
              <text x="360" y="330" textAnchor="middle" fill={equalMode ? '#86efac' : '#fca5a5'} fontSize="17" fontWeight="900">
                {equalMode
                  ? `Every strip is the EXACT same length: 1/${parts} of the whole ribbon!`
                  : 'Unequal cuts! The tower banners will not match!'}
              </text>
              <text x="360" y="354" textAnchor="middle" fill="#cbd5e1" fontSize="14" fontWeight="700">
                Notice: Cutting into more strips makes each 1/d strip shorter!
              </text>
            </svg>
          )}
        </div>

        {/* Bottom Scrubber / Cut Mode Bar */}
        <div className="sim-scrubber-bar">
          <span className="sim-scrubber-label">Equal Parts (d): {parts}</span>
          <input
            type="range"
            min={allowedCounts[0]}
            max={allowedCounts[allowedCounts.length - 1]}
            step="1"
            value={parts}
            onChange={(e) => {
              const v = Number(e.target.value);
              const nearest = allowedCounts.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
              handleSetParts(nearest);
            }}
            className="sim-range-slider"
            aria-label="Adjust number of parts"
          />
          <button
            onClick={() => handleToggleMode(!equalMode)}
            className={`sim-chip-btn ${equalMode ? 'active-cyan' : 'active-red'}`}
          >
            {equalMode ? '✅ Equal Cut' : '❌ Messy Cut'}
          </button>
        </div>
      </div>

      {/* RIGHT: Guided Discovery & Grade-3 Check */}
      <div className="sim-controls-panel">
        <div className="sim-scenario-banner">
          {actIdx === 0 && "Help the King fix his mistake! Cut 1 whole pizza into equal slices, then tap a slice to serve a guard."}
          {actIdx === 1 && "Aisha & her friends want to share 1 royal chocolate bar fairly. Try snapping it equally vs. messily!"}
          {actIdx === 2 && "Zara is cutting 1 meter of festival ribbon for the castle towers. Make sure every strip is equal!"}
        </div>

        <div className="sim-step-card">
          <div className="sim-step-heading">
            <span>1. Cut into Equal Parts</span>
            <span className="sim-value-pill">{parts} parts</span>
          </div>
          <div className="sim-chip-group">
            {allowedCounts.map((n) => (
              <button
                key={n}
                onClick={() => handleSetParts(n)}
                className={`sim-chip-btn ${parts === n ? 'active-gold' : ''}`}
              >
                {n} parts (1/{n})
              </button>
            ))}
          </div>
          <p className="sim-sub-note">
            Toggle <strong className="text-white">Messy Cut vs Equal Cut</strong> to see why fractions NEED equal parts!
          </p>
        </div>

        <div className={`sim-step-card ${quizChoice ? 'accent-green' : 'accent-gold'}`}>
          <div className="sim-step-heading">
            <span>2. Quick Discovery Check</span>
          </div>
          <p className="sim-sub-note" style={{ color: '#fff' }}>
            {actIdx === 0 && 'Which gives Mike a BIGGER slice of pizza?'}
            {actIdx === 1 && 'Which gives you a BIGGER piece of chocolate?'}
            {actIdx === 2 && 'Which ribbon strip is LONGER?'}
          </p>
          <div className="sim-chip-group">
            {(actIdx === 2 ? ['1/3', '1/6'] : ['1/2', '1/6']).map((opt) => {
              const correctOpt = actIdx === 2 ? '1/3' : '1/2';
              const picked = quizChoice === opt;
              const isRight = opt === correctOpt;
              return (
                <button
                  key={opt}
                  onClick={() => handleQuizPick(opt)}
                  className={`sim-chip-btn ${
                    picked ? (isRight ? 'active-cyan' : 'active-red') : ''
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {quizChoice && (
            <div className={`sim-feedback-box ${quizChoice === (actIdx === 2 ? '1/3' : '1/2') ? 'success' : 'error'}`}>
              {quizChoice === (actIdx === 2 ? '1/3' : '1/2')
                ? '🎉 Spot on! Fewer equal parts means EACH piece is bigger!'
                : 'Look at the picture! Sharing with fewer people gives a BIGGER piece — try the other one!'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
