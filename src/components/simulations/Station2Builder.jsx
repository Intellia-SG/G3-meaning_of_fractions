import React, { useState, useEffect } from 'react';
import { narrate, cheer } from '../../utils/audio';

const ORDERS = {
  0: [
    { id: 0, title: "Priya's Slice", desc: 'Cut into 4 equal slices and serve 1/4 for Priya!', targetN: 1, targetD: 4, hint: 'Bottom number = 4 slices total. Tap 1 slice to serve 1/4!' },
    { id: 1, title: 'Three Guards Feast', desc: 'Cut into 4 equal slices and serve 3/4 for 3 guards!', targetN: 3, targetD: 4, hint: 'Denominator = 4 total slices. Tap 3 slices for the Numerator!' },
    { id: 2, title: 'Royal Banquet Pizza', desc: 'Cut into 8 equal slices and serve 5/8 for the table!', targetN: 5, targetD: 8, hint: 'Set total slices to 8, then tap 5 slices!' },
  ],
  1: [
    { id: 0, title: 'Berry Sheet Cake', desc: 'Cut the rectangular cake into 3 equal bars and glaze 2/3!', targetN: 2, targetD: 3, hint: 'Set total parts = 3 equal bars, then tap 2 bars to glaze!' },
    { id: 1, title: 'Party Tray Squares', desc: 'Cut the cake into 6 equal squares and glaze 4/6!', targetN: 4, targetD: 6, hint: 'Set total parts = 6, then tap 4 squares!' },
    { id: 2, title: 'Quartered Brownie', desc: 'Cut the cake into 4 equal squares and glaze 3/4!', targetN: 3, targetD: 4, hint: 'Set total parts = 4, then tap 3 squares!' },
  ],
  2: [
    { id: 0, title: 'Half-Full Berry Jug', desc: 'Mark the jug into 2 equal levels and pour 1/2 full!', targetN: 1, targetD: 2, hint: 'Set marks = 2, then pour 1 scoop to reach 1/2!' },
    { id: 1, title: 'Guard Energy Potion', desc: 'Mark the jug into 5 equal levels and pour 2/5 full!', targetN: 2, targetD: 5, hint: 'Set marks = 5, then pour 2 scoops to reach 2/5!' },
    { id: 2, title: 'Festival Punch Pitcher', desc: 'Mark the jug into 4 equal levels and pour 3/4 full!', targetN: 3, targetD: 4, hint: 'Set marks = 4, then pour 3 scoops to reach 3/4!' },
  ],
};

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

export default function Station2Builder({ actIdx, onCompleteActivity, audioEnabled }) {
  const orders = ORDERS[actIdx];
  const [orderIdx, setOrderIdx] = useState(0);
  const [denom, setDenom] = useState(4);
  const [selectedSet, setSelectedSet] = useState(() => new Set());
  const [pourLevel, setPourLevel] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [completedOrders, setCompletedOrders] = useState(() => new Set());

  const currentOrder = orders[orderIdx];

  useEffect(() => {
    setOrderIdx(0);
    setDenom(actIdx === 1 ? 3 : actIdx === 2 ? 2 : 4);
    setSelectedSet(new Set());
    setPourLevel(0);
    setFeedback(null);
    setShowHint(false);
    setCompletedOrders(new Set());
  }, [actIdx]);

  const handleChangeDenom = (newD) => {
    setDenom(newD);
    setSelectedSet(new Set());
    setPourLevel((p) => Math.min(p, newD));
    setFeedback(null);
  };

  const togglePart = (idx) => {
    setFeedback(null);
    setSelectedSet((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const currentNumerator = actIdx === 2 ? pourLevel : selectedSet.size;

  const handleCheck = () => {
    if (denom !== currentOrder.targetD) {
      setFeedback({
        ok: false,
        msg: `Check the BOTTOM number! The order needs ${currentOrder.targetD} equal parts, not ${denom}.`,
      });
      return;
    }
    if (currentNumerator !== currentOrder.targetN) {
      setFeedback({
        ok: false,
        msg: `Check the TOP number! You selected ${currentNumerator}, but the order asks for ${currentOrder.targetN}!`,
      });
      return;
    }

    const nextDone = new Set([...completedOrders, orderIdx]);
    setCompletedOrders(nextDone);
    setFeedback({
      ok: true,
      msg: `🎉 Perfect ${currentOrder.targetN}/${currentOrder.targetD}! You got both Top & Bottom right!`,
    });
    if (nextDone.size >= orders.length) {
      onCompleteActivity(`s2-${actIdx}`);
    }
    if (audioEnabled) {
      narrate([cheer('You mastered counting fractions! The numerator counts the shaded pieces, and the denominator tells us the total number of equal parts.')]);
    }
  };

  const selectOrder = (i) => {
    setOrderIdx(i);
    setSelectedSet(new Set());
    setPourLevel(0);
    setFeedback(null);
    setShowHint(false);
  };

  const allowedDenoms = actIdx === 0 ? [2, 3, 4, 6, 8] : actIdx === 1 ? [2, 3, 4, 6] : [2, 3, 4, 5, 6];

  // Build rectangular grid cells for Cake (actIdx === 1)
  const cakeCells = (() => {
    const x = 105, y = 74, w = 390, h = 252;
    if (denom === 4) {
      const cols = 2, rows = 2;
      return Array.from({ length: 4 }, (_, k) => ({
        idx: k,
        x: x + (k % cols) * (w / cols),
        y: y + Math.floor(k / cols) * (h / rows),
        w: w / cols,
        h: h / rows,
      }));
    }
    if (denom === 6) {
      const cols = 3, rows = 2;
      return Array.from({ length: 6 }, (_, k) => ({
        idx: k,
        x: x + (k % cols) * (w / cols),
        y: y + Math.floor(k / cols) * (h / rows),
        w: w / cols,
        h: h / rows,
      }));
    }
    const cw = w / denom;
    return Array.from({ length: denom }, (_, k) => ({
      idx: k,
      x: x + k * cw,
      y,
      w: cw,
      h,
    }));
  })();

  return (
    <div className="sim-lab-grid">
      {/* LEFT: Interactive Kitchen Canvas */}
      <div className="sim-canvas-panel">
        <div className="sim-hud-strip">
          <div className="sim-hud-tile highlight-gold">
            <span className="sim-hud-label">Target Order:</span>
            <span className="sim-hud-value">{currentOrder.targetN}/{currentOrder.targetD}</span>
          </div>
          <div className="sim-hud-tile highlight-cyan">
            <span className="sim-hud-label">Your Fraction:</span>
            <span className="sim-hud-value">{currentNumerator}/{denom}</span>
          </div>
          <div className={`sim-hud-tile ${completedOrders.has(orderIdx) ? 'highlight-green' : ''}`}>
            <span className="sim-hud-label">Orders Done:</span>
            <span className="sim-hud-value">{completedOrders.size} / {orders.length}</span>
          </div>
        </div>

        <div className="sim-svg-stage">
          {actIdx === 0 && (
            <svg viewBox="0 0 720 400" className="sim-svg-canvas" preserveAspectRatio="xMidYMid meet">
              <defs>
                <clipPath id="s2PizzaClip">
                  <circle cx="235" cy="200" r="154" />
                </clipPath>
              </defs>

              <circle cx="235" cy="200" r="168" fill="#5c3a1e" stroke="#926033" strokeWidth="5" />
              <image
                href="/assets/images/sim_pizza_top.jpg"
                x="62"
                y="27"
                width="346"
                height="346"
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#s2PizzaClip)"
              />

              {Array.from({ length: denom }, (_, i) => {
                const span = 360 / denom;
                const start = i * span;
                const end = (i + 1) * span;
                const isSel = selectedSet.has(i);
                const [lx, ly] = polarToXY(235, 200, 96, (start + end) / 2);
                return (
                  <g key={i} onClick={() => togglePart(i)} style={{ cursor: 'pointer' }}>
                    <path
                      d={wedgePath(235, 200, 154, start, end)}
                      fill={isSel ? 'rgba(251, 146, 60, 0.45)' : 'rgba(12, 10, 34, 0.35)'}
                      stroke={isSel ? '#fde047' : '#0b0824'}
                      strokeWidth={isSel ? '4.5' : '3.5'}
                    />
                    <circle
                      cx={lx}
                      cy={ly}
                      r="19"
                      fill={isSel ? '#fb923c' : 'rgba(15, 23, 42, 0.8)'}
                      stroke={isSel ? '#fff' : '#64748b'}
                      strokeWidth="2"
                    />
                    <text x={lx} y={ly + 6} textAnchor="middle" fill="#fff" fontSize="15" fontWeight="900">
                      {isSel ? '✓' : i + 1}
                    </text>
                  </g>
                );
              })}

              {/* Right Scroll Card */}
              <g transform="translate(450, 48)">
                <rect x="0" y="0" width="246" height="304" rx="20" fill="rgba(15, 23, 42, 0.92)" stroke="#fb923c" strokeWidth="2" />
                <text x="123" y="34" textAnchor="middle" fill="#fde047" fontSize="18" fontWeight="900">
                  Zara's Fraction Scroll
                </text>
                <text x="123" y="108" textAnchor="middle" fill="#fb923c" fontSize="64" fontWeight="900">
                  {currentNumerator}
                </text>
                <line x1="78" y1="126" x2="168" y2="126" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                <text x="123" y="190" textAnchor="middle" fill="#38bdf8" fontSize="64" fontWeight="900">
                  {denom}
                </text>
                <text x="123" y="238" textAnchor="middle" fill="#fb923c" fontSize="15" fontWeight="800">
                  ↑ Top = {currentNumerator} slices tapped
                </text>
                <text x="123" y="264" textAnchor="middle" fill="#38bdf8" fontSize="15" fontWeight="800">
                  ↓ Bottom = {denom} equal slices
                </text>
              </g>
            </svg>
          )}

          {actIdx === 1 && (
            <svg viewBox="0 0 720 400" className="sim-svg-canvas" preserveAspectRatio="xMidYMid meet">
              <defs>
                <clipPath id="s2CakeClip">
                  <rect x="105" y="74" width="390" height="252" rx="14" />
                </clipPath>
              </defs>

              <rect x="85" y="54" width="430" height="292" rx="22" fill="#312018" stroke="#926033" strokeWidth="4" />
              <image
                href="/assets/images/sim_cake_rect.jpg"
                x="50"
                y="-50"
                width="500"
                height="500"
                preserveAspectRatio="xMidYMid meet"
                clipPath="url(#s2CakeClip)"
              />

              {cakeCells.map((c) => {
                const isSel = selectedSet.has(c.idx);
                return (
                  <g key={c.idx} onClick={() => togglePart(c.idx)} style={{ cursor: 'pointer' }}>
                    <rect
                      x={c.x}
                      y={c.y}
                      width={c.w}
                      height={c.h}
                      fill={isSel ? 'rgba(244, 114, 182, 0.52)' : 'rgba(15, 23, 42, 0.16)'}
                      stroke={isSel ? '#fde047' : '#1e1b4b'}
                      strokeWidth={isSel ? '4.5' : '3.5'}
                    />
                    <circle
                      cx={c.x + c.w / 2}
                      cy={c.y + c.h / 2}
                      r="20"
                      fill={isSel ? '#ec4899' : 'rgba(15, 23, 42, 0.8)'}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={c.x + c.w / 2}
                      y={c.y + c.h / 2 + 6}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize="16"
                      fontWeight="900"
                    >
                      {isSel ? '🍓' : c.idx + 1}
                    </text>
                  </g>
                );
              })}

              {/* Right Scroll Card */}
              <g transform="translate(532, 54)">
                <rect x="0" y="0" width="168" height="292" rx="18" fill="rgba(15,23,42,0.92)" stroke="#f472b6" strokeWidth="2" />
                <text x="84" y="34" textAnchor="middle" fill="#fde047" fontSize="16" fontWeight="900">Glazed Cake</text>
                <text x="84" y="106" textAnchor="middle" fill="#fb923c" fontSize="58" fontWeight="900">{currentNumerator}</text>
                <line x1="46" y1="124" x2="122" y2="124" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                <text x="84" y="186" textAnchor="middle" fill="#38bdf8" fontSize="58" fontWeight="900">{denom}</text>
                <text x="84" y="236" textAnchor="middle" fill="#f9a8d4" fontSize="14" fontWeight="800">
                  {currentNumerator} glazed
                </text>
                <text x="84" y="258" textAnchor="middle" fill="#7dd3fc" fontSize="14" fontWeight="800">
                  out of {denom}
                </text>
              </g>
            </svg>
          )}

          {actIdx === 2 && (
            <svg viewBox="0 0 720 400" className="sim-svg-canvas" preserveAspectRatio="xMidYMid meet">
              <defs>
                <clipPath id="jugClip">
                  <rect x="170" y="66" width="170" height="266" rx="22" />
                </clipPath>
                <linearGradient id="berryJuice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" />
                  <stop offset="100%" stopColor="#9f1239" />
                </linearGradient>
              </defs>

              {/* Wooden Shelf */}
              <rect x="110" y="342" width="300" height="22" rx="8" fill="#78350f" stroke="#b45309" strokeWidth="2" />

              {/* Glass Pitcher Handle */}
              <path d="M 340 110 C 392 110, 392 250, 340 250" fill="none" stroke="rgba(186, 230, 253, 0.7)" strokeWidth="14" strokeLinecap="round" />

              {/* Pitcher Background */}
              <rect x="170" y="66" width="170" height="266" rx="22" fill="rgba(224, 242, 254, 0.1)" stroke="#bae6fd" strokeWidth="5" />

              {/* Liquid Fill */}
              {pourLevel > 0 && (
                <g clipPath="url(#jugClip)">
                  <rect
                    x="170"
                    y={66 + 266 * (1 - pourLevel / denom)}
                    width="170"
                    height={266 * (pourLevel / denom)}
                    fill="url(#berryJuice)"
                  />
                  <line
                    x1="170"
                    y1={66 + 266 * (1 - pourLevel / denom)}
                    x2="340"
                    y2={66 + 266 * (1 - pourLevel / denom)}
                    stroke="#fda4af"
                    strokeWidth="4"
                  />
                </g>
              )}

              {/* Interactive Level Marks */}
              {Array.from({ length: denom }, (_, i) => {
                const levelNum = i + 1;
                const yPos = 66 + 266 * (1 - levelNum / denom);
                return (
                  <g key={levelNum} onClick={() => { setPourLevel(levelNum); setFeedback(null); }} style={{ cursor: 'pointer' }}>
                    <rect x="170" y={yPos} width="170" height={266 / denom} fill="transparent" />
                    <line x1="170" y1={yPos} x2="220" y2={yPos} stroke="#fde047" strokeWidth="3" />
                    <text x="150" y={yPos + 6} textAnchor="end" fill="#fde047" fontSize="16" fontWeight="900">
                      {levelNum}/{denom}
                    </text>
                  </g>
                );
              })}

              {/* Right Telemetry Panel */}
              <g transform="translate(430, 56)">
                <rect x="0" y="0" width="248" height="288" rx="20" fill="rgba(15,23,42,0.92)" stroke="#fb7185" strokeWidth="2" />
                <text x="124" y="34" textAnchor="middle" fill="#fde047" fontSize="18" fontWeight="900">Juice Level</text>
                <text x="124" y="108" textAnchor="middle" fill="#fb923c" fontSize="62" fontWeight="900">{pourLevel}</text>
                <line x1="80" y1="126" x2="168" y2="126" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                <text x="124" y="188" textAnchor="middle" fill="#38bdf8" fontSize="62" fontWeight="900">{denom}</text>
                <text x="124" y="236" textAnchor="middle" fill="#fda4af" fontSize="15" fontWeight="800">
                  Tap a mark on the jug
                </text>
                <text x="124" y="258" textAnchor="middle" fill="#cbd5e1" fontSize="14" fontWeight="700">
                  or use + / - Scoop below!
                </text>
              </g>
            </svg>
          )}
        </div>

        {/* Bottom Interactive Controls */}
        <div className="sim-scrubber-bar">
          <span className="sim-scrubber-label">
            {actIdx === 2 ? `Pour Scoops: ${pourLevel}/${denom}` : `Tap parts on the ${actIdx === 0 ? 'pizza' : 'cake'}: ${currentNumerator}/${denom}`}
          </span>
          {actIdx === 2 ? (
            <div className="sim-chip-group" style={{ marginLeft: 'auto' }}>
              <button onClick={() => { setPourLevel((p) => Math.max(0, p - 1)); setFeedback(null); }} className="sim-chip-btn">− Scoop</button>
              <button onClick={() => { setPourLevel((p) => Math.min(denom, p + 1)); setFeedback(null); }} className="sim-chip-btn active-gold">+ Scoop</button>
            </div>
          ) : (
            <button onClick={() => { setSelectedSet(new Set()); setFeedback(null); }} className="sim-chip-btn" style={{ marginLeft: 'auto' }}>
              Clear Selection
            </button>
          )}
        </div>
      </div>

      {/* RIGHT: Order Selector & Controls */}
      <div className="sim-controls-panel">
        <div className="sim-scenario-banner">
          {currentOrder.desc}
        </div>

        <div className="sim-step-card">
          <div className="sim-step-heading">
            <span>Order Ticket</span>
            <div className="sim-chip-group">
              {orders.map((o, i) => (
                <button
                  key={o.id}
                  onClick={() => selectOrder(i)}
                  className={`sim-chip-btn ${orderIdx === i ? 'active-gold' : completedOrders.has(i) ? 'active-cyan' : ''}`}
                >
                  {completedOrders.has(i) ? '✓ ' : ''}#{i + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="sim-control-row">
            <span>1. Set Bottom (Total Equal Parts):</span>
            <span className="sim-value-pill">d = {denom}</span>
          </div>
          <div className="sim-chip-group">
            {allowedDenoms.map((d) => (
              <button
                key={d}
                onClick={() => handleChangeDenom(d)}
                className={`sim-chip-btn ${denom === d ? 'active-cyan' : ''}`}
              >
                {d} parts
              </button>
            ))}
          </div>
        </div>

        <div className={`sim-step-card ${feedback?.ok ? 'accent-green' : 'accent-gold'}`}>
          <div className="sim-step-heading">
            <span>2. Check Your Fraction</span>
          </div>
          <div className="sim-formula-box">
            Your build: {currentNumerator} / {denom} &nbsp;•&nbsp; Target: {currentOrder.targetN} / {currentOrder.targetD}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handleCheck} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
              Check Order ✨
            </button>
            <button onClick={() => setShowHint((h) => !h)} className="btn btn-outline btn-sm" title="Show Hint">
              💡
            </button>
          </div>
          {showHint && <div className="sim-feedback-box hint">💡 {currentOrder.hint}</div>}
          {feedback && (
            <div className={`sim-feedback-box ${feedback.ok ? 'success' : 'error'}`}>
              {feedback.msg}
              {feedback.ok && orderIdx < orders.length - 1 && (
                <div style={{ marginTop: 6 }}>
                  <button onClick={() => selectOrder(orderIdx + 1)} className="sim-chip-btn active-gold">
                    Next Order →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
