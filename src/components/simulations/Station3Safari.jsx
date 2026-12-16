import React, { useState, useEffect } from 'react';
import { narrate, cheer } from '../../utils/audio';

const SAFARI_SCENES = {
  0: [
    {
      id: 'fruits',
      title: 'Banquet Fruit Table',
      image: '/assets/images/safari_fruit_table.jpg',
      prompt: 'Step 1: Tap all the RED APPLES on the table!',
      question: 'Step 2: What fraction of the 5 fruits are RED APPLES?',
      targetKind: 'apple',
      targetCount: 3,
      totalCount: 5,
      options: ['3/5', '2/5', '3/2', '5/3'],
      correct: '3/5',
      items: [
        { id: 0, kind: 'apple',  label: 'Apple 1',  cx: 216,  cy: 485, r: 108 },
        { id: 1, kind: 'apple',  label: 'Apple 2',  cx: 505,  cy: 485, r: 108 },
        { id: 2, kind: 'apple',  label: 'Apple 3',  cx: 800,  cy: 485, r: 108 },
        { id: 3, kind: 'orange', label: 'Orange 1', cx: 1094, cy: 492, r: 108 },
        { id: 4, kind: 'orange', label: 'Orange 2', cx: 1384, cy: 492, r: 108 },
      ],
      hint: 'Count the red apples you tapped (3) on top, and ALL 5 fruits on the bottom = 3/5!',
    },
    {
      id: 'cupcakes',
      title: 'Royal Bakery Tray',
      image: '/assets/images/safari_bakery_tray.jpg',
      prompt: 'Step 1: Tap all the PINK STRAWBERRY cupcakes!',
      question: 'Step 2: What fraction of the 8 cupcakes are PINK STRAWBERRY?',
      targetKind: 'pink',
      targetCount: 5,
      totalCount: 8,
      options: ['5/8', '3/8', '5/3', '4/8'],
      correct: '5/8',
      items: [
        { id: 0, kind: 'pink', cx: 425,  cy: 325, r: 104 },
        { id: 1, kind: 'pink', cx: 675,  cy: 325, r: 104 },
        { id: 2, kind: 'pink', cx: 925,  cy: 325, r: 104 },
        { id: 3, kind: 'pink', cx: 1175, cy: 325, r: 104 },
        { id: 4, kind: 'pink', cx: 425,  cy: 578, r: 104 },
        { id: 5, kind: 'choc', cx: 675,  cy: 578, r: 104 },
        { id: 6, kind: 'choc', cx: 925,  cy: 578, r: 104 },
        { id: 7, kind: 'choc', cx: 1175, cy: 578, r: 104 },
      ],
      hint: '5 pink cupcakes on top, 8 total cupcakes on the bottom = 5/8!',
    },
  ],
  1: [
    {
      id: 'library',
      title: "Zara's Royal Library",
      image: '/assets/images/safari_library_shelf.jpg',
      prompt: 'Step 1: Tap all the GREEN spellbooks on the shelf!',
      question: 'Step 2: What fraction of the 6 books are GREEN?',
      targetKind: 'green',
      targetCount: 2,
      totalCount: 6,
      options: ['2/6', '4/6', '2/4', '1/4'],
      correct: '2/6',
      items: [
        { id: 0, kind: 'green', cx: 257,  cy: 552, r: 115, rect: { x: 170,  y: 370, w: 175, h: 365 } },
        { id: 1, kind: 'green', cx: 482,  cy: 552, r: 115, rect: { x: 395,  y: 370, w: 175, h: 365 } },
        { id: 2, kind: 'blue',  cx: 702,  cy: 552, r: 115, rect: { x: 620,  y: 370, w: 165, h: 365 } },
        { id: 3, kind: 'blue',  cx: 917,  cy: 552, r: 115, rect: { x: 835,  y: 370, w: 165, h: 365 } },
        { id: 4, kind: 'blue',  cx: 1127, cy: 552, r: 115, rect: { x: 1045, y: 370, w: 165, h: 365 } },
        { id: 5, kind: 'blue',  cx: 1342, cy: 552, r: 115, rect: { x: 1255, y: 370, w: 175, h: 365 } },
      ],
      hint: 'There are 2 green books out of 6 books in total → 2/6!',
    },
    {
      id: 'garden',
      title: 'Castle Flower Planter',
      image: '/assets/images/safari_garden_bed.jpg',
      prompt: 'Step 1: Tap all the RED ROSES in the planter!',
      question: 'Step 2: What fraction of the 6 flowers are RED ROSES?',
      targetKind: 'rose',
      targetCount: 3,
      totalCount: 6,
      options: ['3/6', '2/6', '3/3', '4/6'],
      correct: '3/6',
      items: [
        { id: 0, kind: 'rose',      cx: 310,  cy: 375, r: 95 },
        { id: 1, kind: 'rose',      cx: 505,  cy: 345, r: 95 },
        { id: 2, kind: 'rose',      cx: 695,  cy: 375, r: 95 },
        { id: 3, kind: 'sunflower', cx: 895,  cy: 355, r: 95 },
        { id: 4, kind: 'sunflower', cx: 1095, cy: 345, r: 95 },
        { id: 5, kind: 'sunflower', cx: 1290, cy: 365, r: 95 },
      ],
      hint: '3 red roses on top, 6 total flowers on the bottom = 3/6 (which is also half)!',
    },
  ],
};

const COMPARE_ROUNDS = [
  {
    a: { n: 1, d: 2, owner: 'Mike', emoji: '🧑‍🍳' },
    b: { n: 1, d: 4, owner: 'Priya', emoji: '👩‍🔬' },
    answer: 'a',
    hint: 'Same 1 slice each — but cutting into 2 pieces makes each piece BIGGER than cutting into 4!',
  },
  {
    a: { n: 2, d: 3, owner: 'Lucas', emoji: '🧑‍🏆' },
    b: { n: 3, d: 4, owner: 'Aisha', emoji: '👩‍🎨' },
    answer: 'b',
    hint: 'Turn on the Bar Helper! 3/4 covers more of the whole bar than 2/3!',
  },
  {
    a: { n: 1, d: 2, owner: 'Zara', emoji: '🧙‍♀️' },
    b: { n: 3, d: 6, owner: 'King', emoji: '👑' },
    answer: 'equal',
    hint: 'Look at the scale and pies — 3 out of 6 is HALF the pie, just like 1/2!',
  },
  {
    a: { n: 5, d: 8, owner: 'Mike', emoji: '🧑‍🍳' },
    b: { n: 2, d: 8, owner: 'Priya', emoji: '👩‍🔬' },
    answer: 'a',
    hint: 'Both pies have 8 equal slices! 5 slices is more than 2 slices.',
  },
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

export default function Station3Safari({ actIdx, onCompleteActivity, audioEnabled }) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [tappedIds, setTappedIds] = useState(() => new Set());
  const [tapWarning, setTapWarning] = useState(null);
  const [pickedFraction, setPickedFraction] = useState(null);
  const [solvedScenes, setSolvedScenes] = useState(() => new Set());
  const [showHint, setShowHint] = useState(false);

  // Comparer state (actIdx === 2)
  const [compRound, setCompRound] = useState(0);
  const [compChoice, setCompChoice] = useState(null);
  const [showBarHelper, setShowBarHelper] = useState(false);
  const [solvedComp, setSolvedComp] = useState(() => new Set());

  useEffect(() => {
    setSceneIdx(0);
    setTappedIds(new Set());
    setTapWarning(null);
    setPickedFraction(null);
    setSolvedScenes(new Set());
    setShowHint(false);
    setCompRound(0);
    setCompChoice(null);
    setShowBarHelper(false);
    setSolvedComp(new Set());
  }, [actIdx]);

  if (actIdx === 2) {
    const cur = COMPARE_ROUNDS[compRound];
    const valA = cur.a.n / cur.a.d;
    const valB = cur.b.n / cur.b.d;
    const tiltDeg = Math.abs(valA - valB) < 0.001 ? 0 : valA > valB ? -7 : 7;
    const isCorrect = compChoice === cur.answer;

    const handleComparePick = (choice) => {
      setCompChoice(choice);
      if (choice === cur.answer) {
        const next = new Set([...solvedComp, compRound]);
        setSolvedComp(next);
        if (next.size >= COMPARE_ROUNDS.length) {
          onCompleteActivity('s3-2');
        }
        if (audioEnabled) {
          narrate([cheer('You understand fraction sizes! When the denominator is the same, more pieces means a bigger fraction. When the denominator is different, you have to think about the size of each piece.')]);
        }
      }
    };

    return (
      <div className="sim-lab-grid">
        <div className="sim-canvas-panel">
          <div className="sim-hud-strip">
            <div className="sim-hud-tile highlight-gold">
              <span className="sim-hud-label">{cur.a.owner}:</span>
              <span className="sim-hud-value">{cur.a.n}/{cur.a.d}</span>
            </div>
            <div className="sim-hud-tile highlight-cyan">
              <span className="sim-hud-label">{cur.b.owner}:</span>
              <span className="sim-hud-value">{cur.b.n}/{cur.b.d}</span>
            </div>
            <div className={`sim-hud-tile ${solvedComp.has(compRound) ? 'highlight-green' : ''}`}>
              <span className="sim-hud-label">Rounds Solved:</span>
              <span className="sim-hud-value">{solvedComp.size} / {COMPARE_ROUNDS.length}</span>
            </div>
          </div>

          <div className="sim-svg-stage">
            <svg viewBox="0 0 720 400" className="sim-svg-canvas" preserveAspectRatio="xMidYMid meet">
              {/* Balance Stand */}
              <polygon points="330,368 390,368 368,266 352,266" fill="#94a3b8" />
              <rect x="290" y="366" width="140" height="16" rx="8" fill="#cbd5e1" />

              {/* Tilting Beam */}
              <g transform={`rotate(${tiltDeg} 360 270)`}>
                <rect x="130" y="262" width="460" height="12" rx="6" fill="#fbbf24" />
                <circle cx="360" cy="268" r="14" fill="#f59e0b" stroke="#fff" strokeWidth="3" />

                {/* Left Pie */}
                <g transform="translate(175, 138)">
                  <circle cx="0" cy="0" r="102" fill="#1e1b4b" stroke="#fb923c" strokeWidth="5" />
                  {Array.from({ length: cur.a.d }, (_, i) => {
                    const span = 360 / cur.a.d;
                    return (
                      <path
                        key={i}
                        d={wedgePath(0, 0, 96, i * span, (i + 1) * span)}
                        fill={i < cur.a.n ? '#fb923c' : 'rgba(255,255,255,0.08)'}
                        stroke="#0b0824"
                        strokeWidth="3"
                      />
                    );
                  })}
                  <text x="0" y="-114" textAnchor="middle" fill="#fde047" fontSize="18" fontWeight="900">
                    {cur.a.emoji} {cur.a.owner}: {cur.a.n}/{cur.a.d}
                  </text>
                </g>

                {/* Right Pie */}
                <g transform="translate(545, 138)">
                  <circle cx="0" cy="0" r="102" fill="#1e1b4b" stroke="#38bdf8" strokeWidth="5" />
                  {Array.from({ length: cur.b.d }, (_, i) => {
                    const span = 360 / cur.b.d;
                    return (
                      <path
                        key={i}
                        d={wedgePath(0, 0, 96, i * span, (i + 1) * span)}
                        fill={i < cur.b.n ? '#38bdf8' : 'rgba(255,255,255,0.08)'}
                        stroke="#0b0824"
                        strokeWidth="3"
                      />
                    );
                  })}
                  <text x="0" y="-114" textAnchor="middle" fill="#7dd3fc" fontSize="18" fontWeight="900">
                    {cur.b.emoji} {cur.b.owner}: {cur.b.n}/{cur.b.d}
                  </text>
                </g>
              </g>

              {/* Optional Aligned Bar Helper */}
              {showBarHelper && (
                <g transform="translate(150, 294)">
                  <rect x="0" y="0" width="420" height="62" rx="12" fill="rgba(15,23,42,0.92)" stroke="#38bdf8" strokeWidth="1.5" />
                  <rect x="16" y="12" width="388" height="16" rx="8" fill="rgba(255,255,255,0.12)" />
                  <rect x="16" y="12" width={388 * valA} height="16" rx="8" fill="#fb923c" />
                  <rect x="16" y="36" width="388" height="16" rx="8" fill="rgba(255,255,255,0.12)" />
                  <rect x="16" y="36" width={388 * valB} height="16" rx="8" fill="#38bdf8" />
                </g>
              )}
            </svg>
          </div>

          <div className="sim-scrubber-bar">
            <span className="sim-scrubber-label">Need help lining them up?</span>
            <button
              onClick={() => setShowBarHelper((v) => !v)}
              className={`sim-chip-btn ${showBarHelper ? 'active-cyan' : ''}`}
              style={{ marginLeft: 'auto' }}
            >
              {showBarHelper ? 'Hide Bar Helper' : '🔍 Show Line-Up Bar Helper'}
            </button>
          </div>
        </div>

        <div className="sim-controls-panel">
          <div className="sim-scenario-banner">
            {cur.a.owner} has <strong>{cur.a.n}/{cur.a.d}</strong> of a pie and {cur.b.owner} has <strong>{cur.b.n}/{cur.b.d}</strong>. Which share is bigger — or are they equal?
          </div>

          <div className="sim-step-card">
            <div className="sim-step-heading">
              <span>Compare Round</span>
              <div className="sim-chip-group">
                {COMPARE_ROUNDS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setCompRound(i); setCompChoice(null); setShowHint(false); }}
                    className={`sim-chip-btn ${compRound === i ? 'active-gold' : solvedComp.has(i) ? 'active-cyan' : ''}`}
                  >
                    {solvedComp.has(i) ? '✓ ' : ''}#{i + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="sim-chip-group">
              <button
                onClick={() => handleComparePick('a')}
                className={`sim-chip-btn ${compChoice === 'a' ? (isCorrect ? 'active-cyan' : 'active-red') : ''}`}
                style={{ flex: 1 }}
              >
                {cur.a.owner} ({cur.a.n}/{cur.a.d}) is Bigger
              </button>
              <button
                onClick={() => handleComparePick('b')}
                className={`sim-chip-btn ${compChoice === 'b' ? (isCorrect ? 'active-cyan' : 'active-red') : ''}`}
                style={{ flex: 1 }}
              >
                {cur.b.owner} ({cur.b.n}/{cur.b.d}) is Bigger
              </button>
            </div>
            <button
              onClick={() => handleComparePick('equal')}
              className={`sim-chip-btn ${compChoice === 'equal' ? (isCorrect ? 'active-cyan' : 'active-red') : ''}`}
            >
              ⚖️ They Are Equal (=)
            </button>
          </div>

          <div className={`sim-step-card ${isCorrect ? 'accent-green' : 'accent-gold'}`}>
            <div className="sim-step-heading">
              <span>Scale Verdict</span>
              <button onClick={() => setShowHint((h) => !h)} className="btn btn-outline btn-sm">💡</button>
            </div>
            {showHint && <div className="sim-feedback-box hint">💡 {cur.hint}</div>}
            {compChoice ? (
              <div className={`sim-feedback-box ${isCorrect ? 'success' : 'error'}`}>
                {isCorrect ? (
                  <>
                    ✅ Correct! {cur.hint}
                    {compRound < COMPARE_ROUNDS.length - 1 && (
                      <div style={{ marginTop: 6 }}>
                        <button
                          onClick={() => { setCompRound((r) => r + 1); setCompChoice(null); setShowHint(false); }}
                          className="sim-chip-btn active-gold"
                        >
                          Next Comparison →
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  `Not quite! Look closely at the balance scale or turn on the Line-Up Bar Helper and try again!`
                )}
              </div>
            ) : (
              <p className="sim-sub-note">Pick which side is bigger (or equal) to lock in your answer!</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Activity 0 & 1: High-Quality Image Item-Selection Safari!
  const scenes = SAFARI_SCENES[actIdx];
  const scene = scenes[sceneIdx];
  const allTargetsTapped = tappedIds.size === scene.targetCount;
  const isFractionCorrect = pickedFraction === scene.correct;

  const handleTapItem = (item) => {
    if (item.kind !== scene.targetKind) {
      setTapWarning(`Oops! Only tap the matching items (${scene.targetKind === 'apple' ? 'red apples' : scene.targetKind === 'pink' ? 'pink strawberry cupcakes' : scene.targetKind === 'green' ? 'green spellbooks' : 'red roses'})!`);
      return;
    }
    setTapWarning(null);
    setTappedIds((prev) => {
      const next = new Set(prev);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
  };

  const handlePickFraction = (opt) => {
    setPickedFraction(opt);
    if (opt === scene.correct) {
      const next = new Set([...solvedScenes, sceneIdx]);
      setSolvedScenes(next);
      if (next.size >= scenes.length) {
        onCompleteActivity(`s3-${actIdx}`);
      }
      if (audioEnabled) {
        narrate([cheer('Perfect! Count the items you tapped on top and ALL items on the bottom!')]);
      }
    }
  };

  const switchScene = (idx) => {
    setSceneIdx(idx);
    setTappedIds(new Set());
    setTapWarning(null);
    setPickedFraction(null);
    setShowHint(false);
  };

  return (
    <div className="sim-lab-grid">
      {/* LEFT: High-Quality Illustrated Photo with Pixel-Exact Interactive Hotspots */}
      <div className="sim-canvas-panel">
        <div className="sim-hud-strip">
          <div className="sim-hud-tile highlight-gold">
            <span className="sim-hud-label">Tapped:</span>
            <span className="sim-hud-value">{tappedIds.size} / {scene.targetCount}</span>
          </div>
          <div className="sim-hud-tile highlight-cyan">
            <span className="sim-hud-label">Total Items:</span>
            <span className="sim-hud-value">{scene.totalCount}</span>
          </div>
          <div className={`sim-hud-tile ${allTargetsTapped ? 'highlight-green' : ''}`}>
            <span className="sim-hud-label">Scenes Solved:</span>
            <span className="sim-hud-value">{solvedScenes.size} / {scenes.length}</span>
          </div>
        </div>

        <div className="sim-svg-stage">
          <svg viewBox="0 0 1600 900" className="sim-svg-canvas" preserveAspectRatio="xMidYMid meet">
            <defs>
              <clipPath id="safariFrameClip">
                <rect x="0" y="0" width="1600" height="900" rx="28" />
              </clipPath>
            </defs>

            <image
              href={scene.image}
              x="0"
              y="0"
              width="1600"
              height="900"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#safariFrameClip)"
            />

            {/* Interactive Hotspots synced 1:1 to image coordinates */}
            {scene.items.map((item) => {
              const isTapped = tappedIds.has(item.id);
              return (
                <g key={item.id} onClick={() => handleTapItem(item)} style={{ cursor: 'pointer' }}>
                  {item.rect ? (
                    <rect
                      x={item.rect.x}
                      y={item.rect.y}
                      width={item.rect.w}
                      height={item.rect.h}
                      rx="18"
                      fill={isTapped ? 'rgba(74, 222, 128, 0.25)' : 'rgba(255,255,255,0.01)'}
                      stroke={isTapped ? '#4ade80' : 'rgba(255,255,255,0.22)'}
                      strokeWidth={isTapped ? '10' : '4'}
                      strokeDasharray={isTapped ? undefined : '16 10'}
                    />
                  ) : (
                    <circle
                      cx={item.cx}
                      cy={item.cy}
                      r={item.r}
                      fill={isTapped ? 'rgba(74, 222, 128, 0.24)' : 'rgba(255,255,255,0.01)'}
                      stroke={isTapped ? '#4ade80' : 'rgba(255,255,255,0.28)'}
                      strokeWidth={isTapped ? '10' : '4'}
                      strokeDasharray={isTapped ? undefined : '16 10'}
                    />
                  )}
                  {isTapped && (
                    <g>
                      <circle cx={item.cx} cy={item.cy - (item.r * 0.72)} r="34" fill="#22c55e" stroke="#ffffff" strokeWidth="5" />
                      <text x={item.cx} y={item.cy - (item.r * 0.72) + 12} textAnchor="middle" fill="#ffffff" fontSize="34" fontWeight="900">
                        ✓
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="sim-scrubber-bar">
          <span className="sim-scrubber-label">
            {allTargetsTapped
              ? `✅ All ${scene.targetCount} found! Now pick the fraction →`
              : scene.prompt}
          </span>
        </div>
      </div>

      {/* RIGHT: Step-by-Step Safari Questions */}
      <div className="sim-controls-panel">
        <div className="sim-scenario-banner">
          {scene.title}: Tap directly on the matching items in the picture, then write the fraction!
        </div>

        <div className="sim-step-card">
          <div className="sim-step-heading">
            <span>1. Scene &amp; Selection</span>
            <div className="sim-chip-group">
              {scenes.map((sc, i) => (
                <button
                  key={sc.id}
                  onClick={() => switchScene(i)}
                  className={`sim-chip-btn ${sceneIdx === i ? 'active-gold' : solvedScenes.has(i) ? 'active-cyan' : ''}`}
                >
                  {solvedScenes.has(i) ? '✓ ' : ''}Scene {i + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="sim-formula-box">
            Tapped: {tappedIds.size} &nbsp;/&nbsp; Total in Photo: {scene.totalCount}
          </div>

          {tapWarning && <div className="sim-feedback-box error">{tapWarning}</div>}
          {!tapWarning && !allTargetsTapped && (
            <p className="sim-sub-note">{scene.prompt}</p>
          )}
        </div>

        <div className={`sim-step-card ${isFractionCorrect ? 'accent-green' : 'accent-gold'}`}>
          <div className="sim-step-heading">
            <span>2. Pick the Fraction</span>
            <button onClick={() => setShowHint((h) => !h)} className="btn btn-outline btn-sm">💡</button>
          </div>
          <p className="sim-sub-note" style={{ color: '#fff' }}>{scene.question}</p>

          <div className="sim-chip-group">
            {scene.options.map((opt) => (
              <button
                key={opt}
                disabled={!allTargetsTapped}
                onClick={() => handlePickFraction(opt)}
                className={`sim-chip-btn ${
                  pickedFraction === opt ? (opt === scene.correct ? 'active-cyan' : 'active-red') : ''
                }`}
                style={{ flex: 1, opacity: allTargetsTapped ? 1 : 0.45 }}
              >
                {opt}
              </button>
            ))}
          </div>

          {!allTargetsTapped && (
            <div className="sim-feedback-box hint">👆 First tap all {scene.targetCount} items in the image to unlock Step 2!</div>
          )}

          {showHint && <div className="sim-feedback-box hint">💡 {scene.hint}</div>}

          {pickedFraction && (
            <div className={`sim-feedback-box ${isFractionCorrect ? 'success' : 'error'}`}>
              {isFractionCorrect ? (
                <>
                  ✅ Yes! {scene.targetCount} out of {scene.totalCount} = {scene.correct}!
                  {sceneIdx < scenes.length - 1 && (
                    <div style={{ marginTop: 6 }}>
                      <button onClick={() => switchScene(sceneIdx + 1)} className="sim-chip-btn active-gold">
                        Next Photo Scene →
                      </button>
                    </div>
                  )}
                </>
              ) : (
                `Not quite! Remember: Top = ${scene.targetCount} items you tapped, Bottom = ${scene.totalCount} total items. Try again!`
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
