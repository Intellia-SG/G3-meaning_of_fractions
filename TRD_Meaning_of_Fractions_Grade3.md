# Technical Requirements Document (TRD)
## Meaning of Fractions — Grade 3 Math Simulation Module
**Platform:** intelliasg.com | **Topic:** Fractions — Lesson 5.1
**Version:** 1.0 | **Date:** June 2026 | **Status:** Draft for Engineering Review

---

## 1. Overview

This TRD specifies the complete technical architecture, component design, data structures, audio pipeline integration, randomisation logic, and deployment requirements for the **Meaning of Fractions** simulation module. All implementation decisions align with the `dsamyak/equal` GitHub repository structure and the audio pipeline defined in `audio_generation_pipeline.md`.

---

## 2. Repository Structure

The module follows the `dsamyak/equal` repo conventions. New module lives at `src/modules/fractions/` within the Intellia SG monorepo.

```
fractions/
├── public/
│   └── assets/
│       └── audio/                     # Pre-generated .mp3 files
│           ├── audio_fraction_intro_john_0.mp3
│           ├── audio_equal_parts_sarah_0.mp3
│           └── ...                    # All pre-generated narration
├── scripts/
│   ├── generate_audio.js              # Offline ElevenLabs batch generator
│   └── clean_audio.js                 # Orphan audio cleanup
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── PhaseLayout.jsx         # Shell: progress bar + audio toggle + character
│   │   │   ├── ProgressBar.jsx
│   │   │   └── CharacterAvatar.jsx
│   │   ├── phases/
│   │   │   ├── IntroPhase.jsx
│   │   │   ├── WonderPhase.jsx
│   │   │   ├── LearnPhaseA.jsx        # What is a fraction?
│   │   │   ├── LearnPhaseB.jsx        # Numerator & denominator
│   │   │   ├── LearnPhaseC.jsx        # Fractions in real life
│   │   │   ├── PracticePhase.jsx
│   │   │   └── CelebrationPhase.jsx
│   │   ├── simulations/
│   │   │   ├── CutterSim.jsx          # Simulation A — equal parts
│   │   │   ├── FractionMatcher.jsx    # Simulation B — visual matching
│   │   │   └── FractionSafari.jsx     # Simulation C — real-world
│   │   ├── ui/
│   │   │   ├── FractionBar.jsx        # Fraction notation display
│   │   │   ├── ShapeCanvas.jsx        # SVG shape renderer
│   │   │   ├── NumberLine.jsx         # Number line component
│   │   │   ├── CharacterSpeech.jsx    # Speech bubble overlay
│   │   │   ├── StarRating.jsx
│   │   │   ├── AnswerFeedback.jsx
│   │   │   └── AudioToggle.jsx
│   │   └── questions/
│   │       ├── MCQQuestion.jsx
│   │       ├── FillQuestion.jsx
│   │       ├── DragDropQuestion.jsx
│   │       ├── TrueFalseQuestion.jsx
│   │       └── NumberLineQuestion.jsx
│   ├── utils/
│   │   ├── audio.js                   # Audio engine (mirrors equal repo)
│   │   ├── audioMap.js               # Auto-generated audio lookup table
│   │   ├── narration.js              # Phase-to-script mapping
│   │   ├── questionBank.js           # Full question pool (60+ questions)
│   │   ├── randomiser.js             # Seeded random selection engine
│   │   └── fractionHelpers.js        # GCD, simplify, generate SVG paths
│   ├── store/
│   │   └── sessionStore.js           # Zustand store for session state
│   ├── styles/
│   │   └── tokens.css                # Design tokens (colours, spacing, type)
│   └── App.jsx                       # Root component + phase router
├── .env.local                        # VITE_ELEVENLABS_API_KEY
└── vite.config.js
```

---

## 3. Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| UI Framework | React 18 | Matches dsamyak/equal repo |
| Build tool | Vite | Fast HMR, matches repo |
| State management | Zustand | Lightweight, matches repo pattern |
| Animation | Framer Motion | Phase transitions, character reactions |
| SVG rendering | Custom + D3 helpers | Fraction shape rendering |
| Drag and drop | @dnd-kit/core | Accessible, touch-friendly |
| Styling | CSS Modules + tokens.css | Scoped, matches repo convention |
| Audio | ElevenLabs API + static MP3 | Per audio_generation_pipeline.md |
| Hosting | Vercel | Per existing pipeline |
| Testing | Vitest + React Testing Library | Unit + integration |

---

## 4. Phase Router & State Machine

### 4.1 Phase Enumeration

```javascript
// src/store/sessionStore.js
export const PHASES = {
  INTRO:       'intro',
  WONDER:      'wonder',
  LEARN_A:     'learn_a',      // What is a fraction?
  SIM_A:       'sim_a',        // Cutter simulation
  LEARN_B:     'learn_b',      // Numerator & denominator
  SIM_B:       'sim_b',        // Fraction Matcher
  LEARN_C:     'learn_c',      // Fractions in real life
  SIM_C:       'sim_c',        // Fraction Safari
  PRACTICE:    'practice',     // Randomised quiz
  CELEBRATE:   'celebrate',    // End screen
};

export const PHASE_ORDER = [
  PHASES.INTRO, PHASES.WONDER,
  PHASES.LEARN_A, PHASES.SIM_A,
  PHASES.LEARN_B, PHASES.SIM_B,
  PHASES.LEARN_C, PHASES.SIM_C,
  PHASES.PRACTICE, PHASES.CELEBRATE,
];
```

### 4.2 Session Store Schema

```javascript
// Zustand store structure
const useSessionStore = create((set, get) => ({
  // Phase management
  currentPhase: PHASES.INTRO,
  phaseIndex: 0,
  completedPhases: [],

  // Audio
  audioEnabled: true,
  currentNarrationId: null,

  // Simulation state
  simA: { attempts: 0, correctCuts: 0, lastShape: null },
  simB: { rounds: 0, stars: 0, flipsUsed: 0 },
  simC: { rounds: 0, correct: 0 },

  // Practice state
  questions: [],           // Session question set (10 drawn from pool)
  currentQuestionIndex: 0,
  answers: [],             // { questionId, selectedAnswer, correct, timeMs }
  score: 0,
  streak: 0,
  stars: 0,                // 0–3

  // Actions
  advancePhase: () => { /* ... */ },
  setAudioEnabled: (v) => set({ audioEnabled: v }),
  submitAnswer: (answer) => { /* ... */ },
  initPractice: () => {
    const questions = selectQuestions();  // randomiser.js
    set({ questions, currentQuestionIndex: 0, answers: [], score: 0, streak: 0 });
  },
}));
```

---

## 5. Audio System

### 5.1 Architecture (verbatim from audio_generation_pipeline.md)

The audio system is a **hybrid pipeline** identical to the existing equal-tau module:

1. **Pre-generation:** All narration scripts are pre-generated offline using `scripts/generate_audio.js` and stored as static `.mp3` assets in `public/assets/audio/`
2. **Dynamic Fallback:** Unknown strings fall back to ElevenLabs API via `/api/elevenlabs` proxy
3. **Synchronisation:** The audio engine plays segments sequentially with eager preloading

### 5.2 Voice Settings

```javascript
// src/utils/audio.js — voice settings per style
const VOICE_SETTINGS = {
  celebration:  { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement:{ stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question:     { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis:     { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking:     { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement:    { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction:  { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};

const VOICE_ID    = 'Xb7hH8MSUJpSbSDYk0k2';  // Alice
const MODEL_ID    = 'eleven_multilingual_v2';
```

### 5.3 Segment Helpers

```javascript
// Segment factory functions — identical pattern to equal repo
export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'celebration' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const encourage = (text) => ({ text, style: 'encouragement' });
export const instruct  = (text) => ({ text, style: 'instruction' });
```

### 5.4 Narration Scripts

```javascript
// src/utils/narration.js (sample)
export function introNarration() {
  return [
    say("Hey there! I'm John. My friends and I are setting up the Fraction Festival — and we need your help!"),
    ask("Are you ready to discover fractions?"),
  ];
}

export function wonderNarration() {
  return [
    say("Mike tried to share a pizza with four friends. But look what happened!"),
    emphasize("The slices are all different sizes — that's not fair at all!"),
    ask("Can you spot what Mike did wrong?"),
  ];
}

export function learnANarration() {
  return [
    say("When we split something into equal parts, each part has a special name — a fraction!"),
    think("A fraction tells us how many equal parts we're talking about out of the whole thing."),
    say("Let's look at this rectangle. If I split it into two equal parts, each part is called one half."),
    emphasize("The key word is EQUAL — all the parts must be exactly the same size!"),
  ];
}

export function learnBNarration() {
  return [
    say("Every fraction has two numbers, and Priya is going to tell us about them."),
    emphasize("The number on the bottom is called the denominator. It tells us how many equal parts the whole is split into."),
    emphasize("The number on the top is called the numerator. It tells us how many parts we're counting."),
    ask("So in the fraction three-quarters, what is the denominator?"),
  ];
}

export function practiceIntroNarration() {
  return [
    say("Lucas here! Think you've mastered fractions? Let's find out with a quick challenge!"),
    instruct("Answer ten questions to earn your Fraction Finder badge. Ready? Let's go!"),
  ];
}

export function correctFeedbackNarration() {
  return [cheer("That's right! Fantastic work!")];
}

export function incorrectFeedbackNarration() {
  return [encourage("Not quite, but don't worry — let's look at the answer together.")];
}
```

### 5.5 Audio Generation Script

```javascript
// scripts/generate_audio.js — phrases array (partial, extend with full script)
const phrases = [
  // Intro
  { text: "Hey there! I'm John. My friends and I are setting up the Fraction Festival — and we need your help!", style: 'statement' },
  { text: "Are you ready to discover fractions?", style: 'question' },

  // Wonder
  { text: "Mike tried to share a pizza with four friends. But look what happened!", style: 'statement' },
  { text: "The slices are all different sizes — that's not fair at all!", style: 'emphasis' },
  { text: "Can you spot what Mike did wrong?", style: 'question' },

  // Learn A
  { text: "When we split something into equal parts, each part has a special name — a fraction!", style: 'statement' },
  { text: "A fraction tells us how many equal parts we're talking about out of the whole thing.", style: 'thinking' },
  { text: "The key word is EQUAL — all the parts must be exactly the same size!", style: 'emphasis' },

  // Learn B
  { text: "Every fraction has two numbers, and Priya is going to tell us about them.", style: 'statement' },
  { text: "The number on the bottom is called the denominator. It tells us how many equal parts the whole is split into.", style: 'emphasis' },
  { text: "The number on the top is called the numerator. It tells us how many parts we're counting.", style: 'emphasis' },
  { text: "So in the fraction three-quarters, what is the denominator?", style: 'question' },

  // Learn C
  { text: "Look around — fractions are everywhere! A chocolate bar broken into 8 pieces. A glass that's half full of juice.", style: 'statement' },
  { text: "A clock showing quarter past three — that's one quarter of an hour!", style: 'emphasis' },

  // Practice
  { text: "Lucas here! Think you've mastered fractions? Let's find out with a quick challenge!", style: 'statement' },
  { text: "Answer ten questions to earn your Fraction Finder badge. Ready? Let's go!", style: 'instruction' },

  // Feedback
  { text: "That's right! Fantastic work!", style: 'celebration' },
  { text: "Not quite, but don't worry — let's look at the answer together.", style: 'encouragement' },
  { text: "Amazing! You got them all right! You're a true Fraction Finder!", style: 'celebration' },

  // Celebration
  { text: "You did it! All six of us are so proud of you!", style: 'celebration' },
  { text: "You've earned the Fraction Finder badge. Fractions are no mystery to you anymore!", style: 'statement' },
];
```

### 5.6 Audio Map (auto-generated sample)

```javascript
// src/utils/audioMap.js — auto-generated by generate_audio.js
export const audioMap = {
  "Hey there! I'm John. My friends and I are setting up the Fraction Festival — and we need your help!":
    "/assets/audio/audio_hey_there_im_john_0.mp3",
  "Are you ready to discover fractions?":
    "/assets/audio/audio_are_you_ready_to_discover_fractions_0.mp3",
  "The slices are all different sizes — that's not fair at all!":
    "/assets/audio/audio_the_slices_are_all_different_0.mp3",
  // ... all pre-generated phrases
};
```

---

## 6. Simulation Components

### 6.1 Simulation A — CutterSim

```jsx
// src/components/simulations/CutterSim.jsx

// Shape pool — randomised per session
const SHAPE_POOL = [
  { id: 'circle',    label: 'Pizza',          svg: CircleSVG },
  { id: 'rectangle', label: 'Chocolate Bar',  svg: RectangleSVG },
  { id: 'square',    label: 'Sandwich',       svg: SquareSVG },
  { id: 'strip',     label: 'Ribbon',         svg: StripSVG },
  { id: 'hexagon',   label: 'Honeycomb',      svg: HexagonSVG },
];

// State per round
const [partsCount, setPartsCount] = useState(null);  // target: random 2–8
const [cutPositions, setCutPositions] = useState([]); // player's cuts
const [isEqual, setIsEqual] = useState(null);

// Equality check algorithm
function checkEqualParts(shape, cuts) {
  // For circles: check angular spacing ± 3°
  // For rectangles/strips: check linear spacing ± 3px
  // Returns { equal: boolean, areas: number[] }
}

// Renders SVG shape with interactive cut lines
// Player drags to position cuts; validates on "Check!" click
```

**Randomisation per session:**
- Shape drawn from SHAPE_POOL without replacement (5 rounds)
- Target parts count: random integer 2–8 for each round
- Shape orientation rotated randomly (0°, 90°, 180°, 270°) for variety

### 6.2 Simulation B — FractionMatcher

```jsx
// src/components/simulations/FractionMatcher.jsx

// A round: show shaded shape, 4 fraction cards face-down
// Player taps to flip; stars based on flips used (≤2=3⭐, 3=2⭐, 4+=1⭐)

function generateRound(seed) {
  const denominator = randomFrom([2, 3, 4, 5, 6, 8], seed);
  const numerator   = randomInt(1, denominator - 1, seed + 1);
  const distractors = generateDistractors(numerator, denominator, 3); // 3 wrong options
  const options     = shuffle([{ n: numerator, d: denominator }, ...distractors], seed + 2);
  return { numerator, denominator, options };
}

function generateDistractors(n, d, count) {
  // Strategy: swap n/d, change one by ±1, use completely different fraction
  const candidates = [
    { n: d, d: n },          // swapped
    { n: n + 1, d: d },      // numerator off by 1
    { n: n, d: d + 1 },      // denominator off by 1
    { n: Math.max(1, n - 1), d: d },
  ];
  return candidates.filter(x => x.n !== n || x.d !== d).slice(0, count);
}
```

### 6.3 Simulation C — FractionSafari

```javascript
// src/utils/fractionSafariScenes.js — scene pool

export const SCENES = [
  {
    id: 'fruit_bowl',
    image: '/assets/scenes/fruit_bowl.png',
    description: 'A fruit bowl with apples and bananas',
    question: "There are {total} fruits in the bowl. {numerator} of them are apples. What fraction are apples?",
    params: { total: [4,6,8], numerator: [1,2,3] },
  },
  {
    id: 'star_row',
    image: '/assets/scenes/stars.svg',
    description: 'A row of coloured stars',
    question: "Sarah coloured {numerator} out of {total} stars yellow. What fraction is yellow?",
    params: { total: [4,5,6,8,10], numerator: [1,2,3,4] },
  },
  {
    id: 'pizza_slices',
    description: 'A pizza with some slices missing',
    question: "Mike's pizza had {total} slices. He ate {eaten}. What fraction is left?",
    params: { total: [4,6,8], eaten: [1,2,3] },
    answerFn: ({ total, eaten }) => ({ n: total - eaten, d: total }),
  },
  // ... 15 more scenes
];

// Each session: pick 6 scenes randomly, randomise params within ranges
```

---

## 7. Question Bank & Randomisation Engine

### 7.1 Question Schema

```typescript
interface Question {
  id: string;                          // Unique ID (e.g., "eq_001")
  type: QuestionType;                  // See enum below
  difficulty: 'easy' | 'medium' | 'hard';
  concept: ConceptTag;
  template: string;                    // Template with {variables}
  variables: Record<string, () => any>;  // Variable generators
  generate: () => GeneratedQuestion;   // Returns a fully instantiated question
  correctAnswer: (params: any) => string | number;
  distractors: (params: any, correct: any) => string[];
}

type QuestionType =
  | 'mcq_4'           // 4-option multiple choice
  | 'fill_in'         // Type the fraction (e.g., "3/4")
  | 'true_false'
  | 'drag_drop'       // Drag fraction label to model
  | 'number_line'     // Drag to position on number line
  | 'odd_one_out';    // 4 images, which doesn't show X?

type ConceptTag =
  | 'equal_parts'
  | 'fraction_reading'
  | 'numerator_denominator'
  | 'word_problem'
  | 'number_line'
  | 'real_world';
```

### 7.2 Sample Question Definitions

```javascript
// src/utils/questionBank.js

export const questionBank = [

  // ─── Equal Parts ───
  {
    id: 'eq_001',
    type: 'true_false',
    difficulty: 'easy',
    concept: 'equal_parts',
    generate() {
      const shape = randomFrom(['circle', 'rectangle', 'square']);
      const isEqual = Math.random() > 0.5;
      return {
        prompt: `Does this shape show equal parts?`,
        visual: { type: 'shape', shape, equal: isEqual },
        correct: isEqual ? 'True' : 'False',
        options: ['True', 'False'],
      };
    }
  },

  // ─── Fraction Reading ───
  {
    id: 'fr_001',
    type: 'mcq_4',
    difficulty: 'easy',
    concept: 'fraction_reading',
    generate() {
      const d = randomFrom([2, 3, 4, 5, 6, 8]);
      const n = randomInt(1, d - 1);
      const correct = `${n}/${d}`;
      return {
        prompt: `What fraction of this shape is shaded?`,
        visual: { type: 'shaded_shape', numerator: n, denominator: d, shape: randomFrom(['rectangle','circle']) },
        correct,
        options: shuffle([correct, ...generateFractionDistractors(n, d, 3)]),
      };
    }
  },

  // ─── Numerator / Denominator ───
  {
    id: 'nd_001',
    type: 'mcq_4',
    difficulty: 'easy',
    concept: 'numerator_denominator',
    generate() {
      const d = randomFrom([3, 4, 5, 6, 8, 10]);
      const n = randomInt(1, d - 1);
      const askFor = randomFrom(['numerator', 'denominator']);
      const correct = askFor === 'numerator' ? n : d;
      return {
        prompt: `In the fraction ${n}/${d}, what is the ${askFor}?`,
        visual: { type: 'fraction_display', n, d, highlight: askFor },
        correct: String(correct),
        options: shuffle([String(correct), String(correct + 1), String(correct - 1 || correct + 2), String(d + n)]),
      };
    }
  },

  // ─── Word Problems (with character names) ───
  {
    id: 'wp_001',
    type: 'mcq_4',
    difficulty: 'medium',
    concept: 'word_problem',
    generate() {
      const character = randomFrom(['Mike', 'Sarah', 'Aisha', 'Lucas', 'Priya', 'John']);
      const food = randomFrom(['sandwich', 'chocolate bar', 'cake', 'pizza']);
      const d = randomFrom([2, 3, 4, 5, 6, 8]);
      const n = randomInt(1, d - 1);
      const correct = `${n}/${d}`;
      return {
        prompt: `${character} cut a ${food} into ${d} equal pieces and ate ${n}. What fraction did ${character} eat?`,
        visual: { type: 'word_scene', character, food, n, d },
        correct,
        options: shuffle([correct, ...generateFractionDistractors(n, d, 3)]),
      };
    }
  },

  // ─── Number Line ───
  {
    id: 'nl_001',
    type: 'number_line',
    difficulty: 'hard',
    concept: 'number_line',
    generate() {
      const fractions = [
        { n: 1, d: 2 }, { n: 1, d: 4 }, { n: 3, d: 4 },
        { n: 1, d: 3 }, { n: 2, d: 3 }, { n: 1, d: 5 },
      ];
      const target = randomFrom(fractions);
      return {
        prompt: `Drag the fraction ${target.n}/${target.d} to the correct place on the number line.`,
        visual: { type: 'number_line', target },
        correct: target.n / target.d,  // decimal position 0–1
        tolerance: 0.05,               // ±5% of number line width accepted
      };
    }
  },

  // ... 55+ more question definitions
];
```

### 7.3 Session Question Selection

```javascript
// src/utils/randomiser.js

const DISTRIBUTION = { easy: 4, medium: 4, hard: 2 };

export function selectQuestions(seed = Date.now()) {
  const rng = seededRandom(seed);
  const byDifficulty = {
    easy:   questionBank.filter(q => q.difficulty === 'easy'),
    medium: questionBank.filter(q => q.difficulty === 'medium'),
    hard:   questionBank.filter(q => q.difficulty === 'hard'),
  };

  const selected = [];
  for (const [diff, count] of Object.entries(DISTRIBUTION)) {
    const pool = shuffle([...byDifficulty[diff]], rng);
    selected.push(...pool.slice(0, count));
  }

  // Generate instantiated questions (resolve templates/variables)
  return shuffle(selected, rng).map(q => ({
    ...q.generate(),
    id: q.id,
    difficulty: q.difficulty,
    concept: q.concept,
  }));
}

// Seeded PRNG (Mulberry32)
function seededRandom(seed) {
  return function() {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
```

---

## 8. Visual Rendering

### 8.1 ShapeCanvas Component

```jsx
// src/components/ui/ShapeCanvas.jsx
// Renders SVG shapes with N equal parts, M of which are shaded

export function ShapeCanvas({ shape, denominator, numerator, interactive, onCut }) {
  // Supported shapes: circle, rectangle, square, strip, hexagon, triangle
  // Uses pure SVG paths — no canvas API
  // Interactive mode: renders draggable cut lines for SimA

  const paths = useMemo(() =>
    generateEqualParts(shape, denominator),
  [shape, denominator]);

  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={`${numerator}/${denominator} of a ${shape}`}>
      {paths.map((path, i) => (
        <path
          key={i}
          d={path}
          fill={i < numerator ? 'var(--color-accent)' : 'var(--color-surface)'}
          stroke="var(--color-border)"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}
```

### 8.2 FractionBar Component

```jsx
// src/components/ui/FractionBar.jsx
// Renders fraction notation with colour-coded numerator/denominator

export function FractionBar({ numerator, denominator, highlightPart, animated }) {
  return (
    <div className={styles.fractionBar} aria-label={`${numerator} over ${denominator}`}>
      <span
        className={cx(styles.number, styles.numerator,
          highlightPart === 'numerator' && styles.highlighted)}
        style={{ '--highlight-color': 'var(--color-accent)' }}
      >
        {numerator}
      </span>
      <hr className={styles.bar} aria-hidden="true" />
      <span
        className={cx(styles.number, styles.denominator,
          highlightPart === 'denominator' && styles.highlighted)}
        style={{ '--highlight-color': 'var(--color-primary)' }}
      >
        {denominator}
      </span>
    </div>
  );
}
```

---

## 9. CSS Design Tokens

```css
/* src/styles/tokens.css — matching equal repo */

:root {
  /* Colours */
  --color-primary:     #5C6BC0;   /* Indigo — learning/trust */
  --color-accent:      #FF7043;   /* Deep Orange — energy */
  --color-correct:     #43A047;   /* Green */
  --color-wrong:       #E53935;   /* Red */
  --color-background:  #FAFAFA;
  --color-surface:     #FFFFFF;
  --color-border:      #E0E0E0;
  --color-text:        #212121;
  --color-text-muted:  #757575;
  --color-numerator:   #FF7043;   /* Orange for top number */
  --color-denominator: #5C6BC0;   /* Indigo for bottom number */

  /* Spacing (8px base unit) */
  --space-xs:  4px;
  --space-sm:  8px;
  --space-md:  16px;
  --space-lg:  24px;
  --space-xl:  32px;
  --space-2xl: 48px;
  --space-3xl: 64px;

  /* Typography */
  --font-display: 'Nunito', sans-serif;
  --font-body:    'Inter', sans-serif;

  --text-xs:   0.75rem;   /* 12px */
  --text-sm:   0.875rem;  /* 14px */
  --text-base: 1rem;      /* 16px */
  --text-lg:   1.125rem;  /* 18px */
  --text-xl:   1.25rem;   /* 20px */
  --text-2xl:  1.5rem;    /* 24px */
  --text-3xl:  1.875rem;  /* 30px */
  --text-4xl:  2.25rem;   /* 36px */

  /* Radii */
  --radius-sm:   4px;
  --radius-md:   8px;
  --radius-lg:   16px;
  --radius-full: 9999px;

  /* Shadows */
  --shadow-sm:  0 1px 3px rgba(0,0,0,0.12);
  --shadow-md:  0 4px 12px rgba(0,0,0,0.10);
  --shadow-lg:  0 8px 24px rgba(0,0,0,0.08);

  /* Animation */
  --transition-fast: 150ms ease;
  --transition-base: 300ms ease;
  --transition-slow: 500ms ease;
}
```

---

## 10. Performance Requirements

### 10.1 Core Web Vitals Targets

| Metric | Target | Strategy |
|--------|--------|----------|
| LCP (Largest Contentful Paint) | < 2.5s | Pre-render intro scene; lazy-load later phases |
| FID / INP | < 100ms | Audio load async; no blocking JS in render path |
| CLS | < 0.1 | Reserve space for audio loading states; fixed character positions |
| Audio first-play latency | < 300ms | Static .mp3 served from CDN with preload hints |

### 10.2 Asset Optimisation

```html
<!-- index.html — preload critical audio -->
<link rel="preload" href="/assets/audio/audio_hey_there_im_john_0.mp3" as="audio" type="audio/mpeg">

<!-- Preconnect to ElevenLabs for dynamic fallback -->
<link rel="preconnect" href="https://api.elevenlabs.io">
```

```javascript
// Vite config — code split per phase
// vite.config.js
export default {
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'phase-practice': ['./src/components/phases/PracticePhase.jsx'],
          'sim-a': ['./src/components/simulations/CutterSim.jsx'],
          'sim-b': ['./src/components/simulations/FractionMatcher.jsx'],
          'sim-c': ['./src/components/simulations/FractionSafari.jsx'],
        }
      }
    }
  }
};
```

### 10.3 Audio Compression

All pre-generated `.mp3` files encoded at:
- **Bitrate:** 64 kbps (sufficient for speech)
- **Sample rate:** 22050 Hz
- **Channels:** Mono
- **Target file size:** < 80KB per file

---

## 11. Accessibility Requirements

### 11.1 Standards
- WCAG 2.1 Level AA compliance required
- ARIA labels on all interactive SVG elements
- Focus management: when phase transitions, focus moves to first interactive element
- `prefers-reduced-motion`: all Framer Motion animations respect this media query

### 11.2 Implementation Patterns

```jsx
// Audio toggle — accessible
<button
  onClick={toggleAudio}
  aria-pressed={audioEnabled}
  aria-label={audioEnabled ? 'Mute narration' : 'Enable narration'}
>
  {audioEnabled ? <VolumeIcon /> : <MuteIcon />}
</button>

// Shaded shape — descriptive alt text
<ShapeCanvas
  aria-label={`A ${shape} divided into ${denominator} equal parts, with ${numerator} parts shaded`}
  role="img"
/>

// Question — skip link for screen readers
<div role="group" aria-labelledby={`q-label-${id}`}>
  <h2 id={`q-label-${id}`} className="sr-only">Question {index + 1} of 10</h2>
  {/* question content */}
</div>
```

---

## 12. API Integration

### 12.1 ElevenLabs Proxy (Dynamic Fallback)

```javascript
// api/elevenlabs.js (Vercel Edge Function)
export default async function handler(req, res) {
  const { text, style } = await req.json();

  const voiceSettings = VOICE_SETTINGS[style] || VOICE_SETTINGS.statement;

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': process.env.ELEVENLABS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        model_id: MODEL_ID,
        voice_settings: voiceSettings,
      }),
    }
  );

  const audio = await response.arrayBuffer();
  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.send(Buffer.from(audio));
}
```

### 12.2 Rate Limiting

- Audio generation script (`generate_audio.js`): 500ms delay between calls (per pipeline.md)
- Dynamic fallback: client-side debounce 200ms; max 1 concurrent request

---

## 13. Environment Variables

```bash
# .env.local
VITE_ELEVENLABS_API_KEY=sk_...     # ElevenLabs API key (client-side for dynamic fallback)
ELEVENLABS_API_KEY=sk_...          # Server-side for Vercel Edge proxy
```

---

## 14. Testing Plan

### 14.1 Unit Tests

| Module | Tests |
|--------|-------|
| `randomiser.js` | Session has exactly 10 questions; no duplicates; difficulty distribution correct |
| `questionBank.js` | Each generator returns valid question with correct/options fields |
| `fractionHelpers.js` | `generateEqualParts()` returns correct SVG paths for each shape |
| `audio.js` | Falls back to API when audioMap miss; preloads next segment |
| `narration.js` | All exported functions return non-empty arrays of valid segments |

### 14.2 Integration Tests

| Flow | Test |
|------|------|
| Full phase progression | User can advance through all 10 phases without error |
| Practice completion | Score calculated correctly; stars awarded at right thresholds |
| Audio toggle | Disabling audio stops narration; re-enabling restarts from current segment |
| SimA equality check | Returns correct result for equal/unequal cuts on all 5 shapes |

### 14.3 Accessibility Tests

- `axe-core` automated scan on each phase component
- Keyboard navigation test: full module completable without mouse
- Screen reader test: NVDA + Chrome; VoiceOver + Safari

---

## 15. Deployment

### 15.1 Vercel Configuration

```json
// vercel.json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    { "source": "/api/elevenlabs", "destination": "/api/elevenlabs.js" }
  ],
  "headers": [
    {
      "source": "/assets/audio/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

### 15.2 Build & Deploy Process

```bash
# 1. Generate all audio (run once per script update)
node scripts/generate_audio.js

# 2. Clean up orphaned audio files
node scripts/clean_audio.js

# 3. Build
npm run build

# 4. Deploy to Vercel
vercel --prod
```

### 15.3 Audio CDN

All `.mp3` files in `public/assets/audio/` are served via Vercel's Edge Network with `Cache-Control: immutable`. File naming convention: `audio_{slugified_text}_{index}.mp3`

---

## 16. Definition of Done

A phase is complete when:
- [ ] All narration segments have matching `.mp3` files in `audioMap.js`
- [ ] Simulation passes randomisation tests (no repeated shapes/questions in a session)
- [ ] All interactive elements meet 44×44px minimum tap target
- [ ] `axe-core` returns zero critical/serious violations
- [ ] Phase renders correctly at 360px, 768px, and 1280px viewport widths
- [ ] LCP measured < 2.5s on simulated 3G network
- [ ] Peer code review approved

---

*Document Owner: Intellia SG Engineering Team*
*Reviewers: Frontend Lead, QA Lead, Instructional Designer, Audio Engineer*
