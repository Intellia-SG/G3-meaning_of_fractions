// ============================================================
// audio.js — Core Audio Engine
// Provides narration queue management with static asset cache,
// dynamic ElevenLabs fallback, and preloading.
// ============================================================

import { audioMap } from './audioMap';
import { useSessionStore } from '../store/sessionStore';

// ── Segment helpers ────────────────────────────────────────────
export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });

// ── URL resolution ────────────────────────────────────────────
async function getAudioUrl(text, style = 'statement') {
  // Check static pre-generated map
  if (audioMap[text]) {
    return audioMap[text];
  }

  console.warn(`[audio] No static audio for: "${text}"`);
  return null;
}

// ── Queue management ──────────────────────────────────────────
let currentQueue = null;
let currentAudio = null;

export async function narrate(segments, stopPrevious = true) {
  if (!useSessionStore.getState().audioEnabled) return;
  if (!segments || segments.length === 0) return;

  if (stopPrevious) stopNarration();

  const queueId = Symbol('queue');
  currentQueue = queueId;

  for (let i = 0; i < segments.length; i++) {
    if (currentQueue !== queueId) break; // Cancelled

    const { text, style } = segments[i];

    // Preload next segment while current plays
    if (i + 1 < segments.length) {
      getAudioUrl(segments[i + 1].text, segments[i + 1].style);
    }

    const url = await getAudioUrl(text, style);
    if (!url || currentQueue !== queueId) break;

    await new Promise((resolve) => {
      const audio = new Audio(url);
      currentAudio = audio;
      audio.onended = resolve;
      audio.onerror = resolve; // Skip on error, don't block queue
      audio.play().catch(resolve);
    });
  }

  if (currentQueue === queueId) currentQueue = null;
}

export function stopNarration() {
  currentQueue = null;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}
