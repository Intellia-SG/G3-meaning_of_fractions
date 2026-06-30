import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import { narrate, stopNarration, say, ask, emphasize } from '../../utils/audio';
const WONDER_SCENES = [
  {
    id: 0,
    bg: 'radial-gradient(ellipse at 50% 50%, #1a0a3e 0%, #0a0a2e 100%)',
    emoji: '🤔',
    headline: 'Something is very wrong in the Kingdom of Kake…',
    subtext: 'The King tried to share a giant pizza with his 4 royal guards — but something went terribly wrong.',
    hint: null,
  },
  {
    id: 1,
    bg: 'radial-gradient(ellipse at 50% 30%, #3d1a00 0%, #0a0a2e 100%)',
    emoji: '😤',
    headline: 'The guards are furious!',
    subtext: "Mike got a HUGE slice. Priya got a TINY sliver. Lucas and Aisha got something in between. They're all getting different amounts!",
    hint: 'Why is everyone getting different amounts?',
  },
  {
    id: 2,
    bg: 'radial-gradient(ellipse at 50% 70%, #0a1a3e 0%, #0a0a2e 100%)',
    emoji: '💡',
    headline: 'What if we could split ANYTHING perfectly equally?',
    subtext: 'What secret rule could the king use to make sure EVERY guard gets exactly the SAME amount?',
    hint: "This magical rule has a name… and you're about to discover it.",
  },
];

const FLOAT_ITEMS = ['?', '½', '?', '¾', '?', '⅓', '?', '¼', '?'];

export default function WonderPhase() {
  const advancePhase = useSessionStore(s => s.advancePhase);
  const [scene, setScene] = useState(0);
  const [showCta, setShowCta] = useState(false);
  const [animPizzas, setAnimPizzas] = useState(false);

  const isLast = scene === WONDER_SCENES.length - 1;
  const current = WONDER_SCENES[scene];

  useEffect(() => {
    setAnimPizzas(false);
    
    const parts = [];
    if (scene === 0) {
      parts.push(say(current.headline));
      parts.push(say(current.subtext));
    } else if (scene === 1) {
      parts.push(emphasize(current.headline));
      parts.push(say(current.subtext));
      if (current.hint) parts.push(ask(current.hint));
    } else if (scene === 2) {
      parts.push(ask(current.headline));
      parts.push(ask(current.subtext));
      if (current.hint) parts.push(say(current.hint));
    }
    narrate(parts);

    let t1, t2;
    if (scene === 1) {
      t1 = setTimeout(() => setAnimPizzas(true), 800);
    }
    if (isLast) {
      t2 = setTimeout(() => setShowCta(true), 1200);
    }
    return () => {
      if (t1) clearTimeout(t1);
      if (t2) clearTimeout(t2);
      stopNarration();
    };
  }, [scene, current, isLast]);

  const handleNext = () => {
    if (isLast) advancePhase();
    else setScene(s => s + 1);
  };

  return (
    <div style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 24px 40px', position: 'relative', overflow: 'hidden' }}>

      {/* Floating mystery symbols */}
      {FLOAT_ITEMS.map((sym, i) => (
        <motion.div
          key={i}
          style={{
            position: 'fixed',
            left: `${(i * 11 + 5) % 95}%`,
            top: `${(i * 17 + 10) % 85}%`,
            fontFamily: 'var(--font-display)',
            fontSize: `${1.5 + (i % 3) * 0.8}rem`,
            fontWeight: 700,
            color: sym === '?' ? 'rgba(255,193,7,0.12)' : 'rgba(255,255,255,0.05)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
          animate={{
            y: [0, -20, 0],
            rotate: [-5, 5, -5],
            opacity: [0.4, 0.8, 0.4],
          }}
          transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.6, ease: 'easeInOut' }}
        >
          {sym}
        </motion.div>
      ))}

      {/* Scene content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={scene}
          style={{ width: '100%', maxWidth: 700, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, textAlign: 'center', gap: 24 }}
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 1.05, y: -30 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          {/* Scene icon — pulsing */}
          <motion.div
            style={{ fontSize: '5rem', lineHeight: 1 }}
            animate={{ scale: [1, 1.12, 1], rotate: [0, -8, 8, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            {current.emoji}
          </motion.div>

          {/* Scene number badge */}
          <motion.div
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 20px', borderRadius: 999, background: 'rgba(255,193,7,0.12)', border: '2px solid rgba(255,193,7,0.3)', fontSize: 'clamp(0.85rem, 2vw, 1rem)', fontWeight: 800, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: 2 }}
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          >
            Scene {scene + 1} of {WONDER_SCENES.length}
          </motion.div>

          {/* Headline */}
          <motion.h1
            style={{ fontSize: 'clamp(2.2rem, 5vw, 3.2rem)', fontFamily: 'var(--font-display)', fontWeight: 900, lineHeight: 1.2, color: '#fff' }}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          >
            {current.headline}
          </motion.h1>

          {/* Sub-text */}
          <motion.p
            style={{ fontSize: 'clamp(1.2rem, 3vw, 1.5rem)', color: 'rgba(255,255,255,0.9)', lineHeight: 1.7, maxWidth: 580, fontWeight: 600 }}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          >
            {current.subtext}
          </motion.p>

          {/* Scene 1 — pizza animation */}
          {scene === 1 && (
            <motion.div
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: animPizzas ? 1 : 0, y: animPizzas ? 0 : 30 }} transition={{ duration: 0.6 }}
              style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}
            >
              {[
                { name: 'Mike', size: 120, color: '#FF5722', label: '😤 Huge slice!' },
                { name: 'Priya', size: 60, color: '#FF9800', label: '😢 Tiny sliver!' },
                { name: 'Lucas', size: 88, color: '#FFC107', label: '😕 Medium?' },
                { name: 'Aisha', size: 75, color: '#FF7043', label: '😒 Smaller?' },
              ].map((guard, i) => (
                <motion.div
                  key={guard.name}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
                  initial={{ opacity: 0, scale: 0, rotate: -20 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2 + i * 0.18, type: 'spring', stiffness: 280, damping: 18 }}
                >
                  <svg width={guard.size} height={guard.size} viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="46" fill={guard.color} />
                    <circle cx="50" cy="50" r="42" fill={guard.color} stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                    {/* pizza lines */}
                    <line x1="50" y1="50" x2="50" y2="8" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                    <line x1="50" y1="50" x2="88" y2="72" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                    <line x1="50" y1="50" x2="12" y2="72" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                  </svg>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem', fontWeight: 700, color: 'rgba(255,255,255,0.9)', textAlign: 'center' }}>{guard.name}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--gold)', textAlign: 'center' }}>{guard.label}</div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Scene 2 — mystery glow */}
          {scene === 2 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6, type: 'spring', stiffness: 200 }}
              style={{ position: 'relative', margin: '8px 0' }}
            >
              <motion.div
                style={{ width: 180, height: 180, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,193,7,0.3) 0%, rgba(255,193,7,0) 70%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem' }}
                animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                🔮
              </motion.div>
            </motion.div>
          )}

          {/* Hint badge */}
          {current.hint && (
            <motion.div
              style={{ padding: '16px 28px', borderRadius: 16, background: 'rgba(255,193,7,0.1)', border: '2px solid rgba(255,193,7,0.3)', fontSize: 'clamp(1.1rem, 3vw, 1.3rem)', color: 'var(--gold)', fontWeight: 800 }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
            >
              💡 {current.hint}
            </motion.div>
          )}

          {/* CTA */}
          <motion.button
            className="btn btn-primary btn-lg"
            onClick={handleNext}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isLast ? (showCta ? 1 : 0) : 1, y: isLast ? (showCta ? 0 : 20) : 0 }}
            transition={{ delay: isLast ? 0 : 0.6, duration: 0.5 }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.97 }}
            style={{ marginTop: 8 }}
          >
            {isLast ? '✨ Discover the Secret! ✨' : (scene === 0 ? 'See what happened →' : 'What could fix this? →')}
          </motion.button>

          {/* Dots */}
          <div style={{ display: 'flex', gap: 8 }}>
            {WONDER_SCENES.map((_, i) => (
              <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: i <= scene ? 'var(--gold)' : 'rgba(255,255,255,0.2)', transition: 'background 0.3s' }} />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
