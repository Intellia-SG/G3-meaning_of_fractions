// ============================================================
// narration.js — Narration Scripts
// Maps each simulation demo to its audio segment sequence.
// Texts here MUST exactly match the pre-generated audioMap keys.
// ============================================================

import { say, instruct, emphasize, cheer, celebrate } from './audio';

// ── Simulate Phase: Phase-level intro (plays once on mount) ──
export function simulateIntroNarration() {
  return [
    say("Welcome to the Simulation Lab! Here you will discover how fractions really work by playing with them yourself. Let's explore together!"),
  ];
}

// ── Demo 1: The Splitter ──────────────────────────────────────
export function simulateSplitterIntro() {
  return [
    instruct("Drag the slider to cut the pizza into more pieces. Watch what happens to each slice as you add more!"),
  ];
}

export function simulateSplitterHint() {
  return [
    emphasize("More slices means each slice gets smaller! That is the secret of fractions — the bigger the denominator, the smaller each piece."),
  ];
}

// ── Demo 2: The Counter ───────────────────────────────────────
export function simulateCounterIntro() {
  return [
    instruct("Tap the slices to shade them. Your goal is to show the fraction on screen by shading exactly the right number of pieces!"),
  ];
}

export function simulateCounterMastered() {
  return [
    cheer("You mastered counting fractions! The numerator counts the shaded pieces, and the denominator tells us the total number of equal parts."),
  ];
}

// ── Demo 3: The Comparer ──────────────────────────────────────
export function simulateComparerIntro() {
  return [
    instruct("Which fraction is bigger? Look at the two pizzas carefully, then tap the one you think shows more!"),
  ];
}

export function simulateComparerInsight() {
  return [
    emphasize("You understand fraction sizes! When the denominator is the same, more pieces means a bigger fraction. When the denominator is different, you have to think about the size of each piece."),
  ];
}

// ── Demo 4: The Builder ───────────────────────────────────────
export function simulateBuilderIntro() {
  return [
    instruct("Press the Build button and watch the fraction come to life, one piece at a time!"),
  ];
}

// ── All Demos Complete ────────────────────────────────────────
export function simulateAllDoneNarration() {
  return [
    celebrate("Amazing! You can build any fraction! You have now explored The Splitter, The Counter, The Comparer, and The Builder. You are a fraction expert!"),
  ];
}
