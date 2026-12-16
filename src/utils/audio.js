// ============================================================
// audio.js — Audio Engine with Subtitle Banner & Static MP3 Map
// Preserves all pre-generated MP3 assets in public/assets/audio/
// and emits live subtitles for NarrationBanner.
// ============================================================

import { audioMap } from './audioMap';
import { useSessionStore } from '../store/sessionStore';

// ── Segment helpers ─────────────────────────────────────────
export const say       = (text) => ({ text, style: 'statement' });
export const ask       = (text) => ({ text, style: 'question' });
export const cheer     = (text) => ({ text, style: 'encouragement' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
export const think     = (text) => ({ text, style: 'thinking' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const instruct  = (text) => ({ text, style: 'instruction' });

// ── Subtitle listeners ──────────────────────────────────────
let subtitleListeners = [];
let activeSubtitleText = '';
let activeAudioPlaying = false;
export let audioMuted = false;

export function subscribeSubtitles(listener) {
  subtitleListeners.push(listener);
  listener({ text: activeSubtitleText, isPlaying: activeAudioPlaying });
  return () => {
    subtitleListeners = subtitleListeners.filter((l) => l !== listener);
  };
}

function notifySubtitles(text, isPlaying) {
  activeSubtitleText = text || '';
  activeAudioPlaying = !!isPlaying;
  subtitleListeners.forEach((l) => {
    try {
      l({ text: activeSubtitleText, isPlaying: activeAudioPlaying });
    } catch (_) {}
  });
}

// Normalize unicode fractions/symbols when looking up static MP3 keys
function resolveStaticAudioUrl(rawText) {
  if (!rawText) return null;
  if (audioMap[rawText]) return audioMap[rawText];
  const normalized = rawText
    .replace(/½/g, '1/2')
    .replace(/¼/g, '1/4')
    .replace(/¾/g, '3/4')
    .replace(/⅓/g, '1/3')
    .replace(/⅔/g, '2/3')
    .replace(/⅕/g, '1/5')
    .replace(/⅗/g, '3/5')
    .replace(/⅝/g, '5/8')
    .replace(/⁴⁄₆/g, '4/6')
    .replace(/=/g, 'equals')
    .replace(/🍕|🎉|📚|✨|👑|🧙‍♀️|📜|💡/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (audioMap[normalized]) return audioMap[normalized];

  // Strip surrounding quotes if present
  const unquoted = normalized.replace(/^"|"$/g, '').trim();
  if (audioMap[unquoted]) return audioMap[unquoted];

  return null;
}

// ── Queue management ────────────────────────────────────────
let currentQueue = null;
let currentAudio = null;

export function setMuted(m) {
  audioMuted = !!m;
  if (m) stopNarration();
}

export function clearSubtitle() {
  stopNarration();
  notifySubtitles('', false);
}

export function stopNarration() {
  currentQueue = null;
  if (currentAudio) {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  notifySubtitles(activeSubtitleText, false);
}

export async function speakSegment(seg) {
  if (!seg) return;
  const text = typeof seg === 'string' ? seg : seg.text;
  if (!text) return;
  await narrate([{ text, style: seg.style || 'statement' }], true);
}

export async function narrate(segments, stopPrevious = true) {
  const storeEnabled = useSessionStore.getState().audioEnabled;
  const segList = Array.isArray(segments) ? segments : [segments];
  const validSegs = segList
    .map((s) => (typeof s === 'string' ? { text: s, style: 'statement' } : s))
    .filter((s) => s && s.text);

  if (validSegs.length === 0) return;

  if (stopPrevious) stopNarration();

  // Always show first subtitle so learners can read along even if muted or no MP3
  notifySubtitles(validSegs[0].text, false);

  if (audioMuted || !storeEnabled) return;

  const queueId = Symbol('queue');
  currentQueue = queueId;

  for (let i = 0; i < validSegs.length; i++) {
    if (currentQueue !== queueId) break;
    const { text } = validSegs[i];
    notifySubtitles(text, true);

    const url = resolveStaticAudioUrl(text);
    if (!url) {
      // No static MP3 for custom/new text: show subtitle briefly without blocking
      notifySubtitles(text, false);
      await new Promise((r) => setTimeout(r, 1200));
      continue;
    }

    await new Promise((resolve) => {
      try {
        const audio = new Audio(url);
        currentAudio = audio;
        const done = () => {
          if (currentAudio === audio) currentAudio = null;
          if (currentQueue === queueId) notifySubtitles(text, false);
          resolve();
        };
        audio.onended = done;
        audio.onerror = done;
        audio.play().catch(done);
      } catch (_) {
        notifySubtitles(text, false);
        resolve();
      }
    });
  }

  if (currentQueue === queueId) currentQueue = null;
}
