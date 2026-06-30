import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSessionStore } from '../../store/sessionStore';
import { narrate, stopNarration, say, celebrate } from '../../utils/audio';
const CHAPTERS = [
  {
    id: 1,
    title: 'The Kingdom of Kake',
    image: '/story_ch1.png',
    imageAlt: 'The magical pizza kingdom',
    speaker: { emoji: '📜', name: 'Narrator' },
    narrative: 'Long ago, in the enchanted Kingdom of Kake, there lived a generous King who had the most magnificent pizza in all the land. Every evening, he would share this pizza with his 4 loyal royal guards who protected the castle.',
    fact: null,
  },
  {
    id: 2,
    title: 'The Great Pizza Disaster',
    image: '/story_ch2.png',
    imageAlt: 'The guards arguing about pizza',
    speaker: { emoji: '👑', name: 'The King' },
    speech: '"Here, guards! I have cut the pizza for you all!" he announced proudly.',
    narrative: 'But the King had a terrible habit — he cut without thinking! Mike\'s slice was enormous, Priya\'s was barely a crumb, and the other guards got something in between. The guards were furious!',
    fact: null,
  },
  {
    id: 3,
    title: 'The Wise Scholar Appears',
    image: '/story_ch3.png',
    imageAlt: 'The scholar with a magical scroll',
    speaker: { emoji: '🧙‍♀️', name: 'Scholar Zara' },
    speech: '"Your Majesty, I have discovered the ancient art of FRACTIONS — the only way to share perfectly equally!"',
    narrative: 'A young scholar named Zara had been studying in the royal library for years. She rushed to the throne room with a glowing magical scroll covered in mysterious numbers and symbols.',
    fact: '📚 A FRACTION is a way to describe equal parts of a whole thing.',
  },
  {
    id: 4,
    title: 'Learning the Fraction Secret',
    image: '/story_ch4.png',
    imageAlt: 'Scholar teaching the children about fractions',
    speaker: { emoji: '🧙‍♀️', name: 'Scholar Zara' },
    speech: '"The BOTTOM number tells us how many equal pieces to cut. The TOP number tells us how many pieces someone gets!"',
    narrative: 'Zara drew a pizza and showed the King: "If we have 4 guards, we cut the pizza into 4 EQUAL parts. Each guard gets 1 part. We write this as 1/4 — one out of four."',
    fact: '🍕 In ¾: the bottom (4) = total equal slices. The top (3) = slices we take.',
  },
  {
    id: 5,
    title: 'The Kingdom Rejoices!',
    image: '/story_ch5.png',
    imageAlt: 'Everyone celebrating with equal pizza slices',
    speaker: { emoji: '👑', name: 'The King' },
    speech: '"Now I understand! Equal parts — that is the magic of fractions! Every guard gets exactly ¼ of the pizza!"',
    narrative: 'The King carefully cut the pizza into 4 EQUAL slices. Every guard got exactly the same amount. The kingdom erupted in cheers! From that day forward, fractions brought fairness to the Kingdom of Kake.',
    fact: '🎉 Fractions = equal parts of a whole. Fair sharing made magical!',
  },
];

export default function StoryPhase() {
  const advancePhase = useSessionStore(s => s.advancePhase);
  const [chapter, setChapter] = useState(0);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [showFact, setShowFact] = useState(false);

  const current = CHAPTERS[chapter];
  const isLast = chapter === CHAPTERS.length - 1;
  const progress = ((chapter + 1) / CHAPTERS.length) * 100;

  useEffect(() => {
    setImgLoaded(false);
    setShowFact(false);
    
    const parts = [];
    if (current.speech) parts.push(say(current.speech));
    if (current.narrative) parts.push(say(current.narrative));
    if (current.fact) parts.push(isLast ? celebrate(current.fact) : say(current.fact));
    narrate(parts);

    let t;
    if (current.fact) {
      t = setTimeout(() => setShowFact(true), 1600);
    }
    return () => {
      if (t) clearTimeout(t);
      stopNarration();
    };
  }, [chapter, current, isLast]);

  const handleNext = () => {
    if (isLast) advancePhase();
    else setChapter(c => c + 1);
  };

  return (
    <div style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '80px 24px 40px', gap: 24 }}>

      {/* Chapter progress */}
      <div style={{ width: '100%', maxWidth: 960 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-display)' }}>
          <span>Chapter {chapter + 1} of {CHAPTERS.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div style={{ height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 99, overflow: 'hidden' }}>
          <motion.div
            style={{ height: '100%', background: 'linear-gradient(90deg, var(--purple-light), var(--gold))', borderRadius: 99 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Story card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={chapter}
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -60 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          style={{ width: '100%', maxWidth: 960, display: 'flex', flexDirection: 'row', background: 'rgba(20,15,60,0.85)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 24, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}
        >
          {/* Chapter image */}
          <div style={{ position: 'relative', width: '45%', flexShrink: 0, minHeight: 460, overflow: 'hidden', background: '#0d0a2e' }}>
            {!imgLoaded && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid rgba(255,193,7,0.3)', borderTop: '3px solid var(--gold)' }} />
                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>Loading illustration…</span>
              </div>
            )}
            <motion.img
              key={current.image}
              src={current.image}
              alt={current.imageAlt}
              onLoad={() => setImgLoaded(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: imgLoaded ? 1 : 0, transition: 'opacity 0.5s' }}
              initial={{ scale: 1.05 }}
              animate={{ scale: 1 }}
              transition={{ duration: 6, ease: 'linear' }}
            />
          </div>

          {/* Content body */}
          <div style={{ width: '55%', padding: '36px 44px', display: 'flex', flexDirection: 'column', gap: 22, justifyContent: 'center' }}>
            {/* Chapter title */}
            <div>
              <div style={{ display: 'inline-block', padding: '6px 16px', borderRadius: 99, background: 'rgba(255,193,7,0.2)', border: '2px solid rgba(255,193,7,0.4)', fontSize: 'clamp(0.85rem, 2vw, 1rem)', fontWeight: 800, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 12 }}>
                Chapter {current.id}
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.2rem, 5vw, 3rem)', fontWeight: 900, margin: 0, color: '#fff', lineHeight: 1.1 }}>{current.title}</h2>
            </div>

            {/* Speaker quote */}
            {current.speech && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}
              >
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, var(--purple-mid), var(--blue-deep))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0, boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}>
                  {current.speaker.emoji}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 'clamp(0.85rem, 2vw, 1rem)', fontWeight: 800, color: 'var(--gold)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>{current.speaker.name}</div>
                  <div style={{ background: 'rgba(255,255,255,0.07)', borderRadius: '8px 24px 24px 24px', padding: '16px 20px', border: '2px solid rgba(255,255,255,0.15)', fontStyle: 'italic', color: 'rgba(255,255,255,0.95)', lineHeight: 1.6, fontSize: 'clamp(1.1rem, 3vw, 1.3rem)', fontWeight: 600 }}>
                    {current.speech}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Narrative text */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              style={{ color: 'rgba(255,255,255,0.9)', lineHeight: 1.8, fontSize: 'clamp(1.15rem, 3vw, 1.4rem)', margin: 0, fontWeight: 500 }}
            >
              {current.narrative}
            </motion.p>

            {/* Fact reveal */}
            {current.fact && (
              <AnimatePresence>
                {showFact && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 16 }}
                    style={{ background: 'linear-gradient(135deg, rgba(255,193,7,0.15), rgba(255,112,67,0.1))', border: '2px solid rgba(255,193,7,0.4)', borderRadius: 20, padding: '18px 24px', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.1rem, 3vw, 1.3rem)', color: 'var(--gold)', lineHeight: 1.5 }}
                  >
                    {current.fact}
                  </motion.div>
                )}
              </AnimatePresence>
            )}

            {/* Navigation */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              {/* Chapter dots */}
              <div style={{ display: 'flex', gap: 8 }}>
                {CHAPTERS.map((_, i) => (
                  <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: i < chapter ? 'var(--green)' : i === chapter ? 'var(--gold)' : 'rgba(255,255,255,0.2)', transition: 'all 0.3s', boxShadow: i === chapter ? '0 0 8px var(--gold)' : 'none' }} />
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                {chapter > 0 && (
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setChapter(c => c - 1)}
                  >
                    ← Back
                  </button>
                )}
                <motion.button
                  className={`btn btn-lg ${isLast ? 'btn-primary' : ''}`}
                  style={!isLast ? { background: 'linear-gradient(135deg, var(--purple-mid), var(--blue-deep))', color: '#fff', fontSize: '1.2rem', fontWeight: 800, padding: '12px 28px' } : { fontSize: '1.2rem', fontWeight: 800, padding: '12px 28px' }}
                  onClick={handleNext}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                >
                  {isLast ? '🧪 Let me try it! →' : 'Next chapter →'}
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
