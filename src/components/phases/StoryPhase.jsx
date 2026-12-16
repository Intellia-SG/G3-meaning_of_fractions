import React, { useState, useEffect } from 'react';
import { useSessionStore } from '../../store/sessionStore';
import { BgSymbols } from '../TopNav';
import { narrate, stopNarration, say, celebrate } from '../../utils/audio';
import '../../styles/StoryPhase.css';

const STORY_SLIDES = [
  {
    id: 1,
    tag: 'Part 1 of 5 • The Kingdom of Kake',
    title: 'A Feast for the Royal Guards',
    image: '/story_ch1.png',
    imageAlt: 'The enchanted Kingdom of Kake castle',
    speakerEmoji: '👑',
    speakerName: 'Narrator',
    body: 'Long ago, in the enchanted Kingdom of Kake, there lived a generous King who shared magnificent pizzas, cakes, and fruit baskets every evening with his 4 loyal royal guards: Mike, Priya, Lucas, and Aisha.',
    quote: 'Sharing 1 whole pizza fairly among 4 guards means everyone needs the SAME size!',
    bubble: 'The King loved feeding his castle guards — until slicing time arrived!',
  },
  {
    id: 2,
    tag: 'Part 2 of 5 • Equal vs. Unequal',
    title: 'The Great Pizza Disaster',
    image: '/story_ch2.png',
    imageAlt: 'The King cutting unequal slices while the guards look upset',
    speakerEmoji: '😤',
    speakerName: 'The King',
    body: "But the King cut without thinking! Mike got an enormous slice, Priya got barely a crumb, and Lucas and Aisha got uneven pieces in between. A messy cut is NOT a fraction because the parts aren't equal!",
    quote: 'Golden Rule: Every part of a fraction MUST be the exact same size.',
    bubble: '"Hey! Why did Mike get half the pizza while I got a tiny sliver?" — Priya',
  },
  {
    id: 3,
    tag: 'Part 3 of 5 • The Magic Scroll',
    title: 'Scholar Zara Appears',
    image: '/story_ch3.png',
    imageAlt: 'Scholar Zara holding a glowing scroll of fractions in the royal library',
    speakerEmoji: '🧙‍♀️',
    speakerName: 'Scholar Zara',
    body: 'A young scholar named Zara rushed from the royal library with a glowing scroll covered in stacked numbers like 1/2, 1/4, and 3/4. "Your Majesty, Fractions are the secret to fair sharing!"',
    quote: 'A FRACTION describes equal parts of a whole pizza, cake, ribbon, or group!',
    bubble: 'You can find fractions in pizzas, chocolate bars, juice jugs, and even fruit baskets!',
  },
  {
    id: 4,
    tag: 'Part 4 of 5 • Top & Bottom Numbers',
    title: 'Numerator & Denominator',
    image: '/story_ch4.png',
    imageAlt: 'Scholar Zara explaining 1/4 slices on a glowing scroll to the King',
    speakerEmoji: '🧙‍♀️',
    speakerName: 'Scholar Zara',
    body: 'Zara drew a pizza cut into 4 equal pieces: "The BOTTOM number (Denominator = 4) tells us how many equal slices to cut. The TOP number (Numerator = 3) tells us how many slices we take!"',
    quote: 'In ¾: Bottom (4) = total equal slices • Top (3) = slices we take',
    bubble: 'Each guard gets 1/4. Together, 3 guards eat 3/4 of the whole pizza!',
  },
  {
    id: 5,
    tag: 'Part 5 of 5 • Fair Sharing Magic',
    title: 'The Kingdom Rejoices!',
    image: '/story_ch5.png',
    imageAlt: 'The King and guards celebrating with equal pizza slices',
    speakerEmoji: '🎉',
    speakerName: 'The King',
    body: 'The King carefully cut the pizza into equal slices, and every guard cheered! Now Scholar Zara invites YOU into the Royal Simulation Lab to cut treats, pour juice, and spot fractions across the kingdom!',
    quote: 'Next Stop: The Simulation Lab — Cut, Build, and Safari!',
    bubble: 'Step into the Lab to test equal cuts, build fractions, and compare fair shares!',
  },
];

export default function StoryPhase() {
  const advancePhase = useSessionStore((s) => s.advancePhase);
  const audioEnabled = useSessionStore((s) => s.audioEnabled);
  const [slideIdx, setSlideIdx] = useState(0);

  const slide = STORY_SLIDES[slideIdx];
  const isLast = slideIdx === STORY_SLIDES.length - 1;
  const progressPercent = Math.round(((slideIdx + 1) / STORY_SLIDES.length) * 100);

  useEffect(() => {
    if (audioEnabled) {
      if (slideIdx === 0) {
        narrate([say('Long ago, in the enchanted Kingdom of Kake, there lived a generous King who had the most magnificent pizza in all the land. Every evening, he would share this pizza with his 4 loyal royal guards who protected the castle.')]);
      } else if (slideIdx === 1) {
        narrate([say("But the King had a terrible habit — he cut without thinking! Mike's slice was enormous, Priya's was barely a crumb, and the other guards got something in between. The guards were furious!")]);
      } else if (slideIdx === 2) {
        narrate([
          say('Your Majesty, I have discovered the ancient art of FRACTIONS — the only way to share perfectly equally!'),
          say('A FRACTION is a way to describe equal parts of a whole thing.'),
        ]);
      } else if (slideIdx === 3) {
        narrate([
          say('The BOTTOM number tells us how many equal pieces to cut. The TOP number tells us how many pieces someone gets!'),
          say('In 3/4: the bottom 4 equals total equal slices. The top 3 equals slices we take.'),
        ]);
      } else if (slideIdx === 4) {
        narrate([
          say('Now I understand! Equal parts — that is the magic of fractions! Every guard gets exactly 1/4 of the pizza!'),
          celebrate('Fractions equal parts of a whole. Fair sharing made magical!'),
        ]);
      }
    }
    return () => stopNarration();
  }, [slideIdx, audioEnabled]);

  const goNext = () => {
    if (!isLast) setSlideIdx((i) => i + 1);
    else advancePhase();
  };

  const goPrev = () => {
    if (slideIdx > 0) setSlideIdx((i) => i - 1);
  };

  return (
    <div className="story-wrap select-none">
      <BgSymbols />

      <div className="story-container fade-in-up">
        <div className="story-progress-bar-row">
          <div className="story-track">
            <div className="story-fill" style={{ width: `${progressPercent}%` }} />
          </div>
          <span className="story-counter-text">
            Chapter {slideIdx + 1} of {STORY_SLIDES.length}
          </span>
        </div>

        <div className="story-main-card" key={slide.id}>
          <div className="story-image-section">
            <div className="story-image-container">
              <img
                src={slide.image}
                alt={slide.imageAlt}
                className="story-full-img"
              />
            </div>
          </div>

          <div className="story-content-section">
            <div className="story-tag-pill">{slide.tag}</div>

            <h2 className="story-title">{slide.title}</h2>

            <p className="story-text">{slide.body}</p>

            <div className="story-prompt-pill">
              <span className="prompt-icon">✨</span>
              <span>{slide.quote}</span>
            </div>

            <div className="story-character-badge">
              <div className="character-avatar-circle">{slide.speakerEmoji}</div>
              <div className="intro-speech-bubble story-bubble-box">
                {slide.bubble}
              </div>
            </div>
          </div>
        </div>

        <div className="story-footer-nav">
          <button
            onClick={goPrev}
            disabled={slideIdx === 0}
            className="btn btn-outline btn-sm"
          >
            ← Back
          </button>

          <div className="story-dots-center">
            {STORY_SLIDES.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setSlideIdx(i)}
                className={`story-nav-dot ${i === slideIdx ? 'active' : i < slideIdx ? 'done' : ''}`}
                aria-label={`Go to chapter ${i + 1}: ${s.title}`}
              />
            ))}
          </div>

          <button onClick={goNext} className="btn btn-primary btn-sm">
            <span>{isLast ? 'Enter Lab 🧪' : 'Next →'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
