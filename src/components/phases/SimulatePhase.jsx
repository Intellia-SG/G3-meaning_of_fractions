import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import { narrate, stopNarration } from '../../utils/audio';
import {
  simulateIntroNarration,
  simulateSplitterIntro,
  simulateSplitterHint,
  simulateCounterIntro,
  simulateCounterMastered,
  simulateComparerIntro,
  simulateComparerInsight,
  simulateBuilderIntro,
  simulateAllDoneNarration,
} from '../../utils/narration';

/* ── Animated SVG Pizza/Circle ─────────────────────────────────── */
function AnimatedPizza({ denominator, numerator, animated, color = '#FF7043' }) {
  const cx = 100, cy = 100, r = 85;
  const slice = (2 * Math.PI) / Math.max(1, denominator);

  const paths = Array.from({ length: Math.max(1, denominator) }, (_, i) => {
    if (denominator === 1) return `M ${cx},${cy - r} A ${r},${r} 0 1 1 ${cx - 0.01},${cy - r} Z`;
    const a1 = i * slice - Math.PI / 2;
    const a2 = (i + 1) * slice - Math.PI / 2;
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    const large = slice > Math.PI ? 1 : 0;
    return `M ${cx},${cy} L ${x1.toFixed(2)},${y1.toFixed(2)} A ${r},${r} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;
  });

  return (
    <svg width="200" height="200" viewBox="0 0 200 200">
      <circle cx={cx} cy={cy} r={r + 4} fill="rgba(0,0,0,0.2)" />
      <circle cx={cx} cy={cy} r={r} fill="#1a0a3e" />
      {paths.map((p, i) => (
        <motion.path
          key={`${denominator}-${i}`}
          d={p}
          fill={i < numerator ? color : 'rgba(255,255,255,0.07)'}
          stroke="#0B0C2A"
          strokeWidth="3"
          initial={animated ? { opacity: 0, scale: 0.6 } : { opacity: 1 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: animated ? i * 0.12 : 0, type: 'spring', stiffness: 250, damping: 18 }}
          whileHover={{ brightness: 1.2 }}
          style={{ cursor: 'default', originX: '100px', originY: '100px' }}
        />
      ))}
      {/* Cut lines */}
      {denominator > 1 && Array.from({ length: denominator }, (_, i) => {
        const angle = i * slice - Math.PI / 2;
        return (
          <motion.line
            key={`line-${i}`}
            x1={cx} y1={cy}
            x2={cx + r * Math.cos(angle)}
            y2={cy + r * Math.sin(angle)}
            stroke="rgba(255,255,255,0.15)"
            strokeWidth="2"
            initial={animated ? { pathLength: 0 } : { pathLength: 1 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: animated ? 0.3 + i * 0.1 : 0, duration: 0.4 }}
          />
        );
      })}
    </svg>
  );
}

/* ── Fraction Display ─────────────────────────────────────────── */
function FractionDisplay({ numerator, denominator, label }) {
  return (
    <div style={{ textAlign: 'center' }}>
      {label && <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1, fontFamily: 'var(--font-display)' }}>{label}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, fontFamily: 'var(--font-display)', fontWeight: 800 }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={numerator}
            initial={{ scale: 1.4, color: '#FFD54F' }}
            animate={{ scale: 1, color: '#FF7043' }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ fontSize: 'clamp(3rem, 6vw, 4rem)', lineHeight: 1 }}
          >
            {numerator}
          </motion.div>
        </AnimatePresence>
        <div style={{ width: 60, height: 4, background: 'rgba(255,255,255,0.7)', borderRadius: 99 }} />
        <AnimatePresence mode="wait">
          <motion.div
            key={denominator}
            initial={{ scale: 1.4, color: '#FFD54F' }}
            animate={{ scale: 1, color: '#64B5F6' }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ fontSize: 'clamp(3rem, 6vw, 4rem)', lineHeight: 1 }}
          >
            {denominator}
          </motion.div>
        </AnimatePresence>
      </div>
      <div style={{ marginTop: 8, fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
        {numerator} out of {denominator} parts
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   DEMO 1 — The Splitter: control denominator
══════════════════════════════════════════════════ */
function Demo1({ onDone, audioEnabled }) {
  const [denom, setDenom] = useState(1);
  const [explored, setExplored] = useState(new Set([1]));
  const [done, setDone] = useState(false);

  // Play instruction audio on mount
  useEffect(() => {
    if (audioEnabled) narrate(simulateSplitterIntro());
    return () => stopNarration();
  }, [audioEnabled]);

  const handleSlider = (val) => {
    setDenom(val);
    const newExplored = new Set([...explored, val]);
    setExplored(newExplored);
    if (newExplored.size >= 5 && !done) {
      // Play the hint audio when milestone reached
      if (audioEnabled) narrate(simulateSplitterHint());
      setTimeout(() => { setDone(true); setTimeout(onDone, 1000); }, 500);
    }
  };

  const fraction = `1/${denom}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, width: '100%' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', fontWeight: 900, margin: '0 0 8px' }}>🍕 The Splitter</h2>
        <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: 'clamp(1.1rem, 3vw, 1.3rem)', fontWeight: 600 }}>Drag the slider to cut the pizza into more pieces. Watch what happens!</p>
      </div>

      <div style={{ display: 'flex', gap: 40, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
        <AnimatedPizza denominator={denom} numerator={0} animated={true} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 200 }}>
          <FractionDisplay numerator={1} denominator={denom} label="Each piece =" />
          <div style={{ padding: '16px 20px', borderRadius: 14, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: 8, fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: 1 }}>Number of slices</div>
            <input
              type="range" min={1} max={8} value={denom}
              onChange={e => handleSlider(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--gold)', cursor: 'pointer', height: 6 }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>
              <span>1</span><span>8</span>
            </div>
          </div>
          <div style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(255,193,7,0.1)', border: '1px solid rgba(255,193,7,0.25)', fontSize: '0.9rem', color: 'var(--gold)', fontWeight: 600 }}>
            💡 More slices → each slice gets <strong>smaller</strong>!
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {[2,3,4,6,8].map(n => (
          <motion.button
            key={n}
            onClick={() => handleSlider(n)}
            style={{ padding: '8px 18px', borderRadius: 99, border: `2px solid ${explored.has(n) ? 'var(--green)' : 'rgba(255,255,255,0.2)'}`, background: explored.has(n) ? 'rgba(76,175,80,0.15)' : 'transparent', color: explored.has(n) ? 'var(--green-light)' : 'rgba(255,255,255,0.7)', fontFamily: 'var(--font-display)', fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem', transition: 'all 0.2s' }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
          >
            {explored.has(n) ? '✓' : ''} ÷{n}
          </motion.button>
        ))}
      </div>

      {done && (
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} style={{ padding: '16px 24px', borderRadius: 16, background: 'rgba(76,175,80,0.2)', border: '2px solid var(--green)', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', color: 'var(--green-light)', textAlign: 'center' }}>
          🎉 Excellent! You explored fractions! Moving on…
        </motion.div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════
   DEMO 2 — The Counter: tap parts to shade them
══════════════════════════════════════════════════ */
function Demo2({ onDone, audioEnabled }) {
  // Play counter instruction on mount
  useEffect(() => {
    if (audioEnabled) narrate(simulateCounterIntro());
    return () => stopNarration();
  }, [audioEnabled]);

  const PUZZLES = [
    { denom: 4, target: 3, label: '¾ of the pizza' },
    { denom: 3, target: 1, label: '⅓ of the bar' },
    { denom: 6, target: 4, label: '⁴⁄₆ of the shape' },
    { denom: 8, target: 5, label: '⅝ of the pizza' },
  ];
  const [pIdx, setPIdx] = useState(0);
  const [selected, setSelected] = useState(new Set());
  const [feedback, setFeedback] = useState(null);
  const [done, setDone] = useState(false);

  const puzzle = PUZZLES[pIdx];
  const cx = 100, cy = 100, r = 85;
  const slice = (2 * Math.PI) / puzzle.denom;

  const paths = Array.from({ length: puzzle.denom }, (_, i) => {
    const a1 = i * slice - Math.PI / 2;
    const a2 = (i + 1) * slice - Math.PI / 2;
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    const large = slice > Math.PI ? 1 : 0;
    return `M ${cx},${cy} L ${x1.toFixed(2)},${y1.toFixed(2)} A ${r},${r} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;
  });

  const toggle = (i) => {
    if (feedback) return;
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const check = () => {
    if (selected.size === puzzle.target) {
      setFeedback('correct');
      setTimeout(() => {
        setFeedback(null);
        setSelected(new Set());
        if (pIdx < PUZZLES.length - 1) setPIdx(p => p + 1);
        else {
          if (audioEnabled) narrate(simulateCounterMastered());
          setDone(true);
          setTimeout(onDone, 1000);
        }
      }, 1000);
    } else {
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 800);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, width: '100%' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', fontWeight: 900, margin: '0 0 8px' }}>👆 The Counter</h2>
        <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: 'clamp(1.1rem, 3vw, 1.3rem)', fontWeight: 600 }}>Tap the slices to shade exactly <strong style={{ color: 'var(--gold)' }}>{puzzle.label}</strong></p>
      </div>

      <div style={{ display: 'flex', gap: 40, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
        <svg width="200" height="200" viewBox="0 0 200 200" style={{ cursor: 'pointer' }}>
          <circle cx={cx} cy={cy} r={r} fill="#1a0a3e" />
          {paths.map((p, i) => (
            <motion.path
              key={`${pIdx}-${i}`}
              d={p}
              fill={selected.has(i) ? '#FF7043' : 'rgba(255,255,255,0.07)'}
              stroke="#0B0C2A"
              strokeWidth="3"
              onClick={() => toggle(i)}
              whileHover={{ fill: selected.has(i) ? '#FF5722' : 'rgba(255,255,255,0.15)' }}
              whileTap={{ scale: 0.95 }}
              animate={feedback === 'correct' && selected.has(i) ? { fill: '#4caf50' } : {}}
              transition={{ duration: 0.2 }}
              style={{ cursor: 'pointer' }}
            />
          ))}
        </svg>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
          <FractionDisplay numerator={selected.size} denominator={puzzle.denom} label="You selected:" />
          <motion.button
            className="btn btn-primary btn-sm"
            onClick={check}
            disabled={selected.size === 0}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            animate={feedback === 'wrong' ? { x: [-8, 8, -8, 8, 0] } : {}}
            transition={feedback === 'wrong' ? { duration: 0.3 } : {}}
          >
            {feedback === 'correct' ? '✅ Correct!' : feedback === 'wrong' ? '❌ Try again' : 'Check! →'}
          </motion.button>
          <div style={{ display: 'flex', gap: 6 }}>
            {PUZZLES.map((_, i) => (
              <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: i < pIdx ? 'var(--green)' : i === pIdx ? 'var(--gold)' : 'rgba(255,255,255,0.2)' }} />
            ))}
          </div>
        </div>
      </div>

      {done && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '16px 24px', borderRadius: 16, background: 'rgba(76,175,80,0.2)', border: '2px solid var(--green)', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--green-light)', textAlign: 'center' }}>
          🎉 You mastered counting fractions!
        </motion.div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════
   DEMO 3 — The Comparer: which fraction is bigger?
══════════════════════════════════════════════════ */
function Demo3({ onDone, audioEnabled }) {
  // Play comparer instruction on mount
  useEffect(() => {
    if (audioEnabled) narrate(simulateComparerIntro());
    return () => stopNarration();
  }, [audioEnabled]);

  const ROUNDS = [
    { a: { n: 1, d: 2 }, b: { n: 1, d: 4 }, answer: 'a', hint: '½ vs ¼ — fewer pieces means each is bigger!' },
    { a: { n: 2, d: 3 }, b: { n: 3, d: 4 }, answer: 'b', hint: '⅔ vs ¾ — count the shaded parts!' },
    { a: { n: 3, d: 6 }, b: { n: 1, d: 2 }, answer: 'equal', hint: '3/6 and ½ are the SAME — equivalent fractions!' },
    { a: { n: 5, d: 8 }, b: { n: 2, d: 8 }, answer: 'a', hint: '5/8 vs 2/8 — same pieces, more taken!' },
  ];
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState(null);
  const [done, setDone] = useState(false);

  const cur = ROUNDS[round];

  const handlePick = (choice) => {
    if (picked) return;
    setPicked(choice);
    setTimeout(() => {
      setPicked(null);
      if (round < ROUNDS.length - 1) setRound(r => r + 1);
      else {
        if (audioEnabled) narrate(simulateComparerInsight());
        setDone(true);
        setTimeout(onDone, 1000);
      }
    }, 1400);
  };

  const isCorrect = picked === cur.answer || (cur.answer === 'equal' && picked === 'equal');

  const barWidth = (n, d) => `${Math.round((n / d) * 100)}%`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, width: '100%' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', fontWeight: 900, margin: '0 0 8px' }}>⚖️ The Comparer</h2>
        <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: 'clamp(1.1rem, 3vw, 1.3rem)', fontWeight: 600 }}>Which fraction is <strong style={{ color: 'var(--gold)' }}>bigger</strong>? Tap it!</p>
      </div>

      <div style={{ display: 'flex', gap: 24, alignItems: 'stretch', flexWrap: 'wrap', justifyContent: 'center', width: '100%', maxWidth: 600 }}>
        {[{ key: 'a', frac: cur.a, label: 'A' }, { key: 'b', frac: cur.b, label: 'B' }].map(({ key, frac, label }) => {
          const state = picked ? (picked === key ? (isCorrect ? 'correct' : 'wrong') : (picked && cur.answer === key ? 'correct' : 'neutral')) : 'default';
          return (
            <motion.div
              key={`${round}-${key}`}
              onClick={() => handlePick(key)}
              style={{ flex: 1, minWidth: 200, padding: '24px 20px', borderRadius: 20, border: `2px solid ${state === 'correct' ? 'var(--green)' : state === 'wrong' ? 'var(--red)' : 'rgba(255,255,255,0.15)'}`, background: state === 'correct' ? 'rgba(76,175,80,0.12)' : state === 'wrong' ? 'rgba(239,83,80,0.1)' : 'rgba(255,255,255,0.05)', cursor: picked ? 'default' : 'pointer', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center', transition: 'all 0.3s' }}
              whileHover={!picked ? { scale: 1.03, border: '2px solid rgba(255,193,7,0.5)' } : {}}
              whileTap={!picked ? { scale: 0.97 } : {}}
            >
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 700, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 2 }}>Option {label}</div>
              <AnimatedPizza denominator={frac.d} numerator={frac.n} animated={false} color={key === 'a' ? '#FF7043' : '#7B2FF7'} />
              <FractionDisplay numerator={frac.n} denominator={frac.d} />
              <div style={{ width: '100%', height: 12, background: 'rgba(255,255,255,0.1)', borderRadius: 99, overflow: 'hidden' }}>
                <motion.div
                  style={{ height: '100%', background: key === 'a' ? 'linear-gradient(90deg, #FF7043, #FF9800)' : 'linear-gradient(90deg, #7B2FF7, #3F51B5)', borderRadius: 99 }}
                  initial={{ width: 0 }}
                  animate={{ width: barWidth(frac.n, frac.d) }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                />
              </div>
            </motion.div>
          );
        })}
        
        {/* Equal button */}
        <motion.div
          onClick={() => handlePick('equal')}
          style={{ width: '100%', padding: '16px 20px', borderRadius: 20, border: `2px solid ${picked === 'equal' ? (isCorrect ? 'var(--green)' : 'var(--red)') : 'rgba(255,255,255,0.15)'}`, background: picked === 'equal' ? (isCorrect ? 'rgba(76,175,80,0.12)' : 'rgba(239,83,80,0.1)') : 'rgba(255,255,255,0.05)', cursor: picked ? 'default' : 'pointer', textAlign: 'center', transition: 'all 0.3s' }}
          whileHover={!picked ? { scale: 1.03, border: '2px solid rgba(255,193,7,0.5)' } : {}}
          whileTap={!picked ? { scale: 0.97 } : {}}
        >
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, color: 'rgba(255,255,255,0.8)' }}>They are Equal =</div>
        </motion.div>
      </div>

      {picked && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ padding: '14px 24px', borderRadius: 14, background: isCorrect ? 'rgba(76,175,80,0.15)' : 'rgba(239,83,80,0.15)', border: `2px solid ${isCorrect ? 'var(--green)' : 'var(--red)'}`, textAlign: 'center', maxWidth: 460 }}
        >
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 4 }}>{isCorrect ? '✅ Correct!' : '❌ Not quite!'}</div>
          <div style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)' }}>{cur.hint}</div>
        </motion.div>
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        {ROUNDS.map((_, i) => (
          <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: i < round ? 'var(--green)' : i === round ? 'var(--gold)' : 'rgba(255,255,255,0.2)' }} />
        ))}
      </div>

      {done && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '16px 24px', borderRadius: 16, background: 'rgba(76,175,80,0.2)', border: '2px solid var(--green)', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--green-light)' }}>
          🏆 You understand fraction sizes!
        </motion.div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════
   DEMO 4 — The Builder: animate building a fraction
══════════════════════════════════════════════════ */
function Demo4({ onDone, audioEnabled }) {
  // Play builder instruction on mount
  useEffect(() => {
    if (audioEnabled) narrate(simulateBuilderIntro());
    return () => stopNarration();
  }, [audioEnabled]);

  const BUILDS = [
    { n: 1, d: 4, name: 'one-quarter', story: 'Build ¼ — one out of 4 equal parts' },
    { n: 3, d: 5, name: 'three-fifths', story: 'Build ⅗ — three out of 5 equal parts' },
    { n: 2, d: 3, name: 'two-thirds', story: 'Build ⅔ — two out of 3 equal parts' },
  ];
  const [bIdx, setBIdx] = useState(0);
  const [shaded, setShaded] = useState(0);
  const [building, setBuilding] = useState(false);
  const [done, setDone] = useState(false);

  const build = BUILDS[bIdx];

  const startBuild = () => {
    if (building) return;
    setBuilding(true);
    setShaded(0);
    let count = 0;
    const interval = setInterval(() => {
      count++;
      setShaded(count);
      if (count >= build.n) {
        clearInterval(interval);
        setTimeout(() => {
          setBuilding(false);
          if (bIdx < BUILDS.length - 1) {
            setTimeout(() => { setShaded(0); setBIdx(b => b + 1); }, 800);
          } else {
            setDone(true);
            setTimeout(onDone, 1200);
          }
        }, 600);
      }
    }, 500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, width: '100%' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 2.8rem)', fontWeight: 900, margin: '0 0 8px' }}>🏗️ The Builder</h2>
        <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: 'clamp(1.1rem, 3vw, 1.3rem)', fontWeight: 600 }}>{build.story}</p>
      </div>

      <div style={{ display: 'flex', gap: 40, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
        <div style={{ position: 'relative' }}>
          <AnimatedPizza denominator={build.d} numerator={shaded} animated={building} />
          {building && shaded < build.n && (
            <motion.div
              style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              <div style={{ fontSize: '2rem' }}>✨</div>
            </motion.div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
          <FractionDisplay numerator={shaded} denominator={build.d} label="Built so far:" />

          <motion.button
            className="btn btn-primary"
            onClick={startBuild}
            disabled={building || shaded === build.n}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{ opacity: building ? 0.7 : 1 }}
          >
            {shaded === build.n ? `✅ Built ${build.name}!` : building ? '🏗️ Building…' : `▶️ Build ${build.name}!`}
          </motion.button>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
            {Array.from({ length: build.d }, (_, i) => (
              <motion.div
                key={i}
                style={{ height: 24, borderRadius: 6, background: i < shaded ? 'linear-gradient(90deg, #FF7043, #FF9800)' : 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', transition: 'all 0.3s' }}
                animate={i < shaded ? { scale: [1, 1.05, 1] } : {}}
              />
            ))}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', textAlign: 'center' }}>Each row = 1 equal part</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        {BUILDS.map((_, i) => (
          <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: i < bIdx ? 'var(--green)' : i === bIdx ? 'var(--gold)' : 'rgba(255,255,255,0.2)' }} />
        ))}
      </div>

      {done && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '16px 24px', borderRadius: 16, background: 'rgba(76,175,80,0.2)', border: '2px solid var(--green)', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--green-light)' }}>
          🎉 Amazing! You can build any fraction!
        </motion.div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════
   SIMULATE PHASE — tabs wrapper
══════════════════════════════════════════════════ */
const DEMOS = [
  { id: 'splitter', icon: '🍕', label: 'The Splitter', Component: Demo1 },
  { id: 'counter',  icon: '👆', label: 'The Counter',  Component: Demo2 },
  { id: 'comparer', icon: '⚖️', label: 'The Comparer', Component: Demo3 },
  { id: 'builder',  icon: '🏗️', label: 'The Builder',  Component: Demo4 },
];

export default function SimulatePhase() {
  const advancePhase = useSessionStore(s => s.advancePhase);
  const audioEnabled = useSessionStore(s => s.audioEnabled);
  const [activeDemo, setActiveDemo] = useState(0);
  const [done, setDone] = useState([false, false, false, false]);

  // Play phase intro once on mount
  useEffect(() => {
    if (audioEnabled) narrate(simulateIntroNarration());
    return () => stopNarration();
  }, [audioEnabled]);

  const handleDemoDone = (i) => {
    const newDone = [...done];
    newDone[i] = true;
    setDone(newDone);
    if (i < DEMOS.length - 1) setTimeout(() => setActiveDemo(i + 1), 1200);
    else {
      if (audioEnabled) narrate(simulateAllDoneNarration());
    }
  };

  const { Component } = DEMOS[activeDemo];
  const allDone = done.every(Boolean);

  return (
    <div style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '80px 24px 40px', gap: 24 }}>

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 8, padding: 8, background: 'rgba(255,255,255,0.05)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.08)', flexWrap: 'wrap', justifyContent: 'center' }}>
        {DEMOS.map((d, i) => (
          <motion.button
            key={d.id}
            onClick={() => setActiveDemo(i)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 10, border: 'none', fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.25s', background: activeDemo === i ? 'var(--purple-mid)' : 'transparent', color: done[i] ? 'var(--green-light)' : activeDemo === i ? '#fff' : 'rgba(255,255,255,0.5)', boxShadow: activeDemo === i ? '0 4px 16px rgba(74,44,138,0.4)' : 'none' }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
          >
            <span>{done[i] ? '✅' : d.icon}</span>
            {d.label}
          </motion.button>
        ))}
      </div>

      {/* Demo panel */}
      <div style={{ width: '100%', maxWidth: 720, background: 'rgba(20,15,60,0.85)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 24, padding: '36px 28px', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDemo}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
          >
            <Component onDone={() => handleDemoDone(activeDemo)} audioEnabled={audioEnabled} />
          </motion.div>
        </AnimatePresence>
      </div>

      {allDone && (
        <motion.button
          className="btn btn-primary btn-lg"
          onClick={advancePhase}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.05 }}
        >
          🎮 Time to Play! →
        </motion.button>
      )}
    </div>
  );
}
