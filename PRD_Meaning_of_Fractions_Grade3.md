# Product Requirements Document (PRD)
## Meaning of Fractions — Grade 3 Math Simulation Module
**Platform:** intelliasg.com | **Grade:** 3 | **Topic:** Fractions — Lesson 5.1 Meaning of Fractions
**Version:** 1.0 | **Date:** June 2026 | **Status:** Draft for Review

---

## 1. Executive Summary

This PRD defines requirements for a **gamified, simulation-first web module** teaching "Meaning of Fractions" to Grade 3 students globally (ages 8–9). The module lives on `intelliasg.com/courses/grade-3-math` and must align with the visual identity and pedagogical architecture of the existing [equal-tau.vercel.app](https://equal-tau.vercel.app/) simulation, built from the `dsamyak/equal` GitHub repository.

The module delivers a narrative-driven learning experience: students follow a cast of globally diverse characters (John, Sarah, Mike, Aisha, Lucas, and Priya) as they solve real-world problems using fractions. Learning comes first; randomised, gamified practice follows.

---

## 2. Background & Motivation

### 2.1 Problem Statement

Grade 3 students struggle to build an *intuitive* understanding of fractions because most platforms teach the symbol before the concept. Students memorise "¾" without understanding that it means "3 out of 4 equal parts." This results in fragile knowledge that collapses when fractions are applied in real contexts.

### 2.2 Opportunity

Intellia SG's Grade 3 Math course (intelliasg.com/courses/grade-3-math) already covers fractions in Section 5 (Lessons 5.1–5.6). This module targets **Lesson 5.1 — Meaning of Fractions**, the foundational entry point. A deep, simulation-based lesson here creates a strong scaffold for the rest of the section.

### 2.3 Design Reference

The [equal-tau.vercel.app](https://equal-tau.vercel.app/) module (GitHub: `dsamyak/equal`) establishes the **design language, component architecture, and pedagogical flow** that this module must match and extend:

- Phase-based navigation (Intro → Learn → Simulate → Practice → Celebrate)
- Sequential narrated segments with ElevenLabs audio
- React-based interactive simulations
- Score/star gamification
- Responsive layout with accessible design

---

## 3. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| Concept comprehension | % of students answering 4/5 practice questions correctly on first attempt | ≥ 75% |
| Engagement | Average session duration | ≥ 8 minutes |
| Completion rate | % of students who complete all phases | ≥ 80% |
| Audio engagement | % of sessions with audio enabled | ≥ 60% |
| Return visits | % of students revisiting practice section | ≥ 40% |

---

## 4. Target Users

### Primary: Grade 3 Students (Ages 8–9)
- Global audience — English as first or second language
- Short attention spans; respond to characters, colour, motion, and reward
- Mix of device types: tablets, laptops, Chromebooks
- May access from low-bandwidth connections

### Secondary: Teachers & Parents
- Need progress visibility
- May use the module as an in-class demonstration tool

---

## 5. Learning Objectives

By completing this module, students will be able to:

1. **Define** a fraction as a representation of equal parts of a whole
2. **Identify** the numerator (top number = parts we have) and denominator (bottom number = total equal parts)
3. **Recognise** fractions in everyday objects: pizza, chocolate bars, water glasses, ribbons, clocks
4. **Read and write** fractions in standard notation (e.g., ¾, ½, ⅔)
5. **Match** visual models (area, length, set models) to fraction notation
6. **Distinguish** equal parts from unequal parts
7. **Locate** unit fractions on a number line (extension)

**Curriculum Alignment:** Singapore MOE Primary 3 Mathematics, Global Common Core Grade 3 (CCSS 3.NF.A.1 & 3.NF.A.2), UK National Curriculum Year 3 Fractions.

---

## 6. Narrative & Story Design

### 6.1 Story World — "The Fraction Festival"

*John, Sarah, Mike, Aisha, Lucas, and Priya are best friends preparing for their school's International Food Festival. They must divide food, decorations, and supplies fairly between their team. Every time they cut, share, or split something equally — they're using fractions!*

### 6.2 Characters

| Character | Nationality | Personality | Role in Story |
|-----------|------------|-------------|---------------|
| **John** | American | Curious, asks the big questions | Narrator / anchor character |
| **Sarah** | British | Organised, loves precision | Explains the rules of equal parts |
| **Mike** | Australian | Funny, makes mistakes and learns | Comic relief, models misconceptions |
| **Aisha** | Nigerian | Creative, visual thinker | Introduces real-world fraction models |
| **Lucas** | Brazilian | Competitive, loves challenges | Drives the gamified challenge phases |
| **Priya** | Indian | Thoughtful, connects patterns | Introduces numerator/denominator naming |

### 6.3 Story Phases

| Phase | Narrative Beat | Math Concept |
|-------|---------------|--------------|
| **Intro** | John invites the player to the festival | Hook & motivation |
| **Wonder** | Mike tries to cut a pizza unequally — disaster! | Why equal parts matter |
| **Learn A** | Sarah explains what a fraction IS | Definition + vocabulary |
| **Simulate A** | Player cuts shapes into equal parts | Equal vs. unequal parts simulation |
| **Learn B** | Priya names the numerator & denominator | Reading fraction notation |
| **Simulate B** | Player matches shaded shapes to fractions | Visual-to-symbolic matching |
| **Learn C** | Aisha spots fractions in real life | Fractions of sets & real objects |
| **Simulate C** | Player finds fractions in everyday scenes | Applied recognition |
| **Practice** | Lucas challenges the player to a quiz duel | Randomised question bank |
| **Celebrate** | All characters cheer the player's mastery | Stars, badge, share |

---

## 7. Module Structure & Phases

### Phase 0 — Landing / Intro (Approx. 45 seconds)

**Trigger:** User lands on module URL
**Content:**
- Animated festival scene with all 6 characters
- John speaks: *"Hey there! I'm John. My friends and I are setting up the Fraction Festival — and we need your help! Are you ready to discover fractions?"*
- Big CTA button: **"Join the Festival! 🎉"**
- Audio toggle (on by default)
- Progress bar visible (Step 1 of 5)

**Exit condition:** User clicks the CTA

---

### Phase 1 — Wonder (Story Hook, ~2 min)

**Purpose:** Create cognitive dissonance — why do fractions need equal parts?

**Narrative:** Mike tries to share a pizza between 4 friends but cuts unequal slices. Lucas gets a tiny slice; Aisha gets a huge one. Everyone is upset.

**Visuals:**
- Animated pizza with Mike "cutting" it (drag interaction)
- Speech bubbles from characters reacting
- Highlight: unequal slices ≠ fair sharing

**Key Question (narrated by John):** *"What went wrong? Can you figure it out?"*

**Learning Delivered:** Intuitive understanding that fractions require equal parts

---

### Phase 2 — Learning Modules (3 sub-phases)

#### 2A — What Is a Fraction?
**Presenter:** Sarah
**Script excerpt (narrated):**
> "When we split something into equal parts, each part has a special name — a fraction! A fraction tells us how many equal parts we're talking about."

**Visuals:**
- Animated rectangle being split into halves, then thirds, then quarters
- Labels appearing: "2 equal parts → halves", "3 equal parts → thirds"
- Side-by-side comparison: equal vs. unequal splits with ✅ / ❌

#### 2B — Numerator & Denominator
**Presenter:** Priya
**Script excerpt (narrated):**
> "The bottom number tells us how many equal parts the whole is split into. The top number tells us how many parts we're looking at. Together, they make a fraction!"

**Visuals:**
- Animated fraction bar appearing with numbers
- Colour-coded: denominator in blue (bottom), numerator in orange (top)
- Interactive label game: tap the correct part of a fraction

#### 2C — Fractions in Real Life
**Presenter:** Aisha
**Script excerpt (narrated):**
> "Look around — fractions are everywhere! A chocolate bar broken into 8 pieces. A glass that's half full of juice. A clock showing quarter past three!"

**Visuals:**
- Scene switcher: 3 real-world scenes (kitchen, playground, classroom)
- Fraction labels appear on objects as Aisha narrates
- Player can tap objects to reveal their fractions

---

### Phase 3 — Simulations (Interactive Labs)

#### Simulation A — "The Cutter" 🍕
**Concept:** Equal vs. unequal parts
**Mechanic:**
- Player is shown a whole shape (circle, square, rectangle)
- A slider lets them choose how many pieces to cut it into (2–8)
- They drag a "knife" to make cuts
- System evaluates: are the parts equal?
- Feedback: ✅ Equal — fraction unlocked! ❌ Unequal — try again
- Shapes rotate across 5 rounds (pizza, cake, sandwich, ribbon, chocolate)

**Randomisation:** Shape type, number of parts, and orientation are randomised each session

#### Simulation B — "Fraction Matcher" 🃏
**Concept:** Visual model ↔ fraction notation
**Mechanic:**
- Left side: shaded shape (e.g., 2 out of 4 parts shaded)
- Right side: 4 fraction cards face-down
- Player flips cards to find the matching fraction
- Stars awarded for fewer flips
- 8 rounds per session, shapes and fractions randomised

#### Simulation C — "Fraction Safari" 🔍
**Concept:** Fractions in sets and real objects
**Mechanic:**
- A scene image (e.g., a fruit bowl with 3 apples and 2 oranges)
- Question: "What fraction of the fruits are apples?"
- Player types or selects the fraction
- 6 scenes total, randomised each session from a pool of 18

---

### Phase 4 — Practice (Gamified Quiz)

**Presenter:** Lucas — *"Think you've got it? Let's see if you can beat my score!"*

**Structure:**
- 10 questions per session, drawn randomly from a pool of 60+
- Question types (randomly distributed):
  - Identify the fraction shown by a shaded model (MCQ × 4 options)
  - Write the fraction for a described situation (fill-in)
  - Choose the correct fraction notation (MCQ)
  - True/False: "This shows equal parts"
  - Match fractions to visual models (drag-and-drop)
  - Number line placement (drag fraction to correct position)
  - Word problem: "Priya ate 3 out of 8 slices. What fraction did she eat?"
  - Odd-one-out: which shape does NOT show ½?
  - "What is the denominator?" (MCQ)
  - "What is the numerator?" (MCQ)

**Randomisation Rules:**
- Pool of 60+ questions, tagged by type and difficulty (Easy/Medium/Hard)
- Each session draws 4 Easy, 4 Medium, 2 Hard
- No question repeats within a session
- Questions draw from random parameters (e.g., fraction values, object types, character names)

**Scoring:**
- +10 points per correct answer
- +5 bonus for streaks of 3+
- -0 for wrong (no penalty, encouraging retry)
- Star rating: ⭐ (60–69%), ⭐⭐ (70–89%), ⭐⭐⭐ (90–100%)

**Feedback:**
- Correct: character celebration animation + sound effect
- Incorrect: gentle hint + show correct answer + "Try the next one!"

---

### Phase 5 — Celebration

**Trigger:** Practice completed
**Content:**
- All 6 characters animated on screen cheering
- Star display (earned vs. 3 stars)
- Badge unlocked: "Fraction Finder 🏅"
- Summary card: score, questions correct, time taken
- CTA options:
  - "Try Again" (rerandomises practice)
  - "Next Lesson: Equivalent Fractions →" (links to Lesson 5.2)
  - "Share my score!" (screenshot/card share)

---

## 8. Audio & Narration

### 8.1 Voice Profile (matching audio_generation_pipeline.md)
- **Provider:** ElevenLabs
- **Voice:** Alice (`Xb7hH8MSUJpSbSDYk0k2`) — Clear, Engaging Educator
- **Model:** `eleven_multilingual_v2`

### 8.2 Audio Strategy
Following the established pipeline:
- All narrative paragraphs and questions are pre-generated as `.mp3` files
- Stored as static assets in `public/assets/audio/`
- Mapped via `src/utils/audioMap.js`
- Dynamic fallback to ElevenLabs API for any non-pre-generated text
- Sequential playback with eager preloading (segment i+1 preloaded while i plays)

### 8.3 Style Guide per Segment Type

| Segment Type | Style | Purpose |
|-------------|-------|---------|
| Story narration | `statement` | Calm, clear storytelling |
| Character dialogue | `emphasis` | Personality, engagement |
| Questions to student | `question` | Inviting, curious |
| Correct answer feedback | `celebration` | Warm, exciting |
| Encouragement on error | `encouragement` | Supportive, gentle |
| Key concept explanations | `thinking` | Deliberate, clear |
| Instructions | `instruction` | Crisp, directive |

### 8.4 Narration Policy
- **Narrate:** All paragraph text, all questions, all feedback lines
- **Do NOT narrate:** Section titles, phase labels, button text, scores

---

## 9. UI/UX Requirements

### 9.1 Design System (matching equal-tau.vercel.app + dsamyak/equal repo)

**Colour Palette:**
- Primary: `#5C6BC0` (Indigo — learning/trust)
- Accent: `#FF7043` (Deep Orange — energy/gamification)
- Background: `#FAFAFA` (off-white)
- Correct: `#43A047` (Green)
- Wrong: `#E53935` (Red)
- Neutral: `#607D8B` (Blue-Grey)

**Typography:**
- Display: **Nunito** (rounded, friendly, child-appropriate)
- Body: **Inter** (clean, readable)
- Math labels: **Nunito Bold** with fraction-specific sizing

**Spacing:** 8px base unit, consistent with existing repo

### 9.2 Layout

- **Desktop:** 2-column layout during simulations (scene left, controls/info right)
- **Mobile/Tablet:** Single-column stacked, large tap targets (min 44×44px)
- **Progress bar:** Persistent top bar showing phase completion
- **Character avatars:** Always visible in corner, react to events

### 9.3 Interaction Design

- All interactive elements have hover states and focus rings
- Drag-and-drop with touch support (React DnD or Framer Motion)
- Animations: enter/exit transitions on phase changes (300ms ease)
- Reduced motion: respect `prefers-reduced-motion`
- Loading states for audio fetch

### 9.4 Accessibility

- All images have descriptive alt text
- Audio narration can be disabled; all content available without it
- Colour is never the sole indicator of state (shape + colour + text)
- Keyboard navigable
- WCAG 2.1 AA minimum compliance

---

## 10. Content Requirements

### 10.1 Question Pool (60+ questions, sample)

**Equal Parts Identification (15 questions)**
- Show shape divided into N parts, some equal, some not — is this a valid fraction model?
- Randomise: shape type (circle, square, rectangle, triangle), N from 2–8

**Fraction Reading (15 questions)**
- Show shaded model → "What fraction is shaded?" (numerators 1–5, denominators 2–8)
- Randomise: shape, shading position, fraction value

**Numerator/Denominator (10 questions)**
- "In the fraction 3/5, what is the denominator?"
- Randomise: fraction value, which part is asked about

**Word Problems using character names (10 questions)**
- "Mike cut his sandwich into 4 equal parts and ate 1. What fraction did he eat?"
- "Sarah coloured 2 out of 6 stars yellow. What fraction is yellow?"
- Randomise: character, object, fraction values (denominator 2–10)

**Number Line (5 questions)**
- Place ½, ¼, ¾, ⅓, ⅔ on a number line from 0 to 1
- Randomise: which fraction to place, position of other markers

**Real-World Fractions (5 questions)**
- "A pizza has 8 slices. Aisha eats 3 slices. What fraction is left?"
- Randomise: food item, total count, eaten count

### 10.2 Fraction Values Covered
Denominators: 2, 3, 4, 5, 6, 8, 10
Numerators: 1 through (denominator − 1)
Unit fractions emphasized: ½, ⅓, ¼, ⅕

---

## 11. Technical Requirements (High-Level)

| Requirement | Specification |
|-------------|--------------|
| Framework | React (matching dsamyak/equal repo structure) |
| Audio | ElevenLabs API + static pre-generated .mp3 assets |
| State management | React Context or Zustand |
| Animations | Framer Motion |
| Randomisation | Seeded random function, no repeats within session |
| Hosting | Vercel (matching existing deploy pipeline) |
| Performance | First Contentful Paint < 2s, audio latency < 300ms |
| Browser support | Chrome 90+, Safari 14+, Firefox 88+, Edge 90+ |
| Device support | Desktop, tablet (768px+), mobile (360px+) |

---

## 12. Out of Scope (v1)

- User accounts / persistent progress tracking
- Multilingual narration (English only for v1)
- Teacher dashboard
- Lessons 5.2–5.6 (covered in future modules)
- Offline mode
- Print worksheets

---

## 13. Dependencies & Assumptions

- ElevenLabs API key available and rate limits sufficient
- Existing `dsamyak/equal` repo structure is the authoritative reference for component architecture
- Intellia SG branding assets (logo, colour tokens) available from design team
- Deployment to `intelliasg.com` handled by existing Vercel pipeline
- Character illustrations commissioned / available from art team

---

## 14. Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Audio latency on low-bandwidth | Medium | High | Pre-generate all audio; compress to 64kbps |
| Mobile drag-and-drop friction | Medium | Medium | Tap-to-select fallback for all drag interactions |
| Question pool exhaustion for returning students | Low | Medium | Pool of 60+ with seeded randomisation |
| ElevenLabs API rate limiting | Low | High | All primary content pre-generated; API only for dynamic fallback |

---

## 15. Timeline (Indicative)

| Milestone | Duration |
|-----------|----------|
| Design approval & component scaffolding | Week 1–2 |
| Story & narration script finalisation | Week 2 |
| Audio pre-generation (ElevenLabs batch) | Week 3 |
| Simulation A, B, C development | Week 3–5 |
| Practice question bank & randomisation engine | Week 5–6 |
| QA & accessibility audit | Week 7 |
| Soft launch on intelliasg.com | Week 8 |

---

*Document Owner: Intellia SG Product Team*
*Review required from: Engineering Lead, Instructional Designer, QA Lead*
