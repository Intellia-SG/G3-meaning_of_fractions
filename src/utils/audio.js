// ============================================================
// audio.js — Core Audio Engine
// Provides narration queue management with static asset cache,
// dynamic ElevenLabs fallback, and preloading.
// ============================================================

import { audioMap } from './audioMap';
import { useSessionStore } from '../store/sessionStore';

// ── Voice settings per style (from audio_generation_pipeline.md) ──
const VOICE_SETTINGS = {
  celebration:  { stability: 0.12, similarity_boost: 0.45, style: 0.75 },
  encouragement:{ stability: 0.16, similarity_boost: 0.50, style: 0.65 },
  question:     { stability: 0.20, similarity_boost: 0.55, style: 0.55 },
  emphasis:     { stability: 0.16, similarity_boost: 0.50, style: 0.60 },
  thinking:     { stability: 0.24, similarity_boost: 0.60, style: 0.35 },
  statement:    { stability: 0.20, similarity_boost: 0.55, style: 0.50 },
  instruction:  { stability: 0.20, similarity_boost: 0.55, style: 0.50 },
};

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL_ID = 'eleven_multilingual_v2';

// ── Segment helpers ────────────────────────────────────────────
export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });

// ── URL resolution ────────────────────────────────────────────
const blobCache = new Map();

async function getAudioUrl(text, style = 'statement') {
  // 1. Check static pre-generated map first (zero latency)
  if (audioMap[text]) {
    return audioMap[text];
  }

  // 2. Check blob cache for already-fetched dynamic audio
  const cacheKey = `${style}::${text}`;
  if (blobCache.has(cacheKey)) {
    return blobCache.get(cacheKey);
  }

  // 3. Dynamic ElevenLabs fallback (requires API key in env)
  const apiKey = import.meta.env.VITE_ELEVENLABS_API_KEY;
  if (!apiKey) {
    console.warn('[audio] No VITE_ELEVENLABS_API_KEY — cannot generate dynamic audio.');
    return null;
  }

  const settings = VOICE_SETTINGS[style] || VOICE_SETTINGS.statement;

  try {
    const resp = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          model_id: MODEL_ID,
          voice_settings: {
            stability: settings.stability,
            similarity_boost: settings.similarity_boost,
            style: settings.style,
            use_speaker_boost: true,
          },
        }),
      }
    );

    if (!resp.ok) throw new Error(`ElevenLabs ${resp.status}`);
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    blobCache.set(cacheKey, url);
    return url;
  } catch (err) {
    console.error('[audio] Dynamic generation failed:', err);
    return null;
  }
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
