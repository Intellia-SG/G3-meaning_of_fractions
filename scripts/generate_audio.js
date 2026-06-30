// ============================================================
// scripts/generate_audio.js
//
// Offline pre-generation script for the Meaning of Fractions
// audio narration pipeline.
//
// USAGE:
//   node scripts/generate_audio.js
//
// REQUIREMENTS:
//   - Create a .env.local file in the project root with:
//     VITE_ELEVENLABS_API_KEY=your_key_here
//   - Or set ELEVENLABS_API_KEY as an environment variable.
//
// This script will:
//   1. Read all phrases below.
//   2. Call the ElevenLabs TTS API per-phrase with the correct
//      style-specific voice settings.
//   3. Save each .mp3 to public/assets/audio/.
//   4. Auto-generate src/utils/audioMap.js.
// ============================================================

import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// ── Load API key from .env.local ───────────────────────────────
function loadApiKey() {
  const envPath = path.join(ROOT, '.env.local');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const [k, ...rest] = line.split('=');
      if (k && k.trim() === 'VITE_ELEVENLABS_API_KEY') {
        return rest.join('=').trim();
      }
    }
  }
  return process.env.ELEVENLABS_API_KEY || process.env.VITE_ELEVENLABS_API_KEY || null;
}

// ── Voice config (from audio_generation_pipeline.md) ──────────
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice
const MODEL_ID = 'eleven_multilingual_v2';

const VOICE_SETTINGS = {
  celebration:   { stability: 0.12, similarity_boost: 0.45, style: 0.75, use_speaker_boost: true },
  encouragement: { stability: 0.16, similarity_boost: 0.50, style: 0.65, use_speaker_boost: true },
  question:      { stability: 0.20, similarity_boost: 0.55, style: 0.55, use_speaker_boost: true },
  emphasis:      { stability: 0.16, similarity_boost: 0.50, style: 0.60, use_speaker_boost: true },
  thinking:      { stability: 0.24, similarity_boost: 0.60, style: 0.35, use_speaker_boost: true },
  statement:     { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
  instruction:   { stability: 0.20, similarity_boost: 0.55, style: 0.50, use_speaker_boost: true },
};

// ── Slugify helper for filenames ───────────────────────────────
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 60);
}

// ── Output directory ───────────────────────────────────────────
const AUDIO_DIR = path.join(ROOT, 'public', 'assets', 'audio');
fs.mkdirSync(AUDIO_DIR, { recursive: true });

// ============================================================
// PHRASES — SOURCE OF TRUTH
// Add new lines here. Only paragraph text and questions.
// Never add titles, headings, or labels.
// ============================================================
const phrases = [
  // ── Simulate Phase: Intro ────────────────────────────────
  { text: "Welcome to the Simulation Lab! Here you will discover how fractions really work by playing with them yourself. Let's explore together!", style: 'statement' },

  // ── Demo 1: The Splitter ─────────────────────────────────
  { text: "Drag the slider to cut the pizza into more pieces. Watch what happens to each slice as you add more!", style: 'instruction' },
  { text: "More slices means each slice gets smaller! That is the secret of fractions — the bigger the denominator, the smaller each piece.", style: 'emphasis' },

  // ── Demo 2: The Counter ──────────────────────────────────
  { text: "Tap the slices to shade them. Your goal is to show the fraction on screen by shading exactly the right number of pieces!", style: 'instruction' },
  { text: "You mastered counting fractions! The numerator counts the shaded pieces, and the denominator tells us the total number of equal parts.", style: 'encouragement' },

  // ── Demo 3: The Comparer ─────────────────────────────────
  { text: "Which fraction is bigger? Look at the two pizzas carefully, then tap the one you think shows more!", style: 'instruction' },
  { text: "You understand fraction sizes! When the denominator is the same, more pieces means a bigger fraction. When the denominator is different, you have to think about the size of each piece.", style: 'emphasis' },

  // ── Demo 4: The Builder ──────────────────────────────────
  { text: "Press the Build button and watch the fraction come to life, one piece at a time!", style: 'instruction' },

  // ── All Demos Complete ────────────────────────────────────
  { text: "Amazing! You can build any fraction! You have now explored The Splitter, The Counter, The Comparer, and The Builder. You are a fraction expert!", style: 'celebration' },
];

// ── HTTP helper (no external deps needed) ─────────────────────
function httpsPost(url, headers, body) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const options = {
      hostname: u.hostname,
      path: u.pathname + u.search,
      method: 'POST',
      headers,
    };
    const req = https.request(options, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(Buffer.concat(chunks));
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${Buffer.concat(chunks).toString()}`));
        }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// ── Main generation loop ───────────────────────────────────────
async function main() {
  const apiKey = loadApiKey();
  if (!apiKey) {
    console.error('❌  No ElevenLabs API key found.');
    console.error('    Create .env.local with: VITE_ELEVENLABS_API_KEY=sk-...');
    process.exit(1);
  }

  console.log(`🎙️  Generating ${phrases.length} audio files...\n`);

  const audioMapEntries = [];
  let generated = 0;
  let skipped = 0;

  for (let i = 0; i < phrases.length; i++) {
    const { text, style } = phrases[i];
    const slug = slugify(text);
    const filename = `${slug}_${i}.mp3`;
    const filePath = path.join(AUDIO_DIR, filename);
    const publicPath = `/assets/audio/${filename}`;

    audioMapEntries.push({ text, publicPath });

    // Skip if already exists (idempotent)
    if (fs.existsSync(filePath)) {
      console.log(`  ⏭️  [${i + 1}/${phrases.length}] SKIP (exists): ${filename}`);
      skipped++;
      continue;
    }

    const settings = VOICE_SETTINGS[style] || VOICE_SETTINGS.statement;
    const bodyJson = JSON.stringify({
      text,
      model_id: MODEL_ID,
      voice_settings: settings,
    });

    try {
      const mp3Buffer = await httpsPost(
        `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
        {
          'Content-Type': 'application/json',
          'xi-api-key': apiKey,
          'Content-Length': Buffer.byteLength(bodyJson),
        },
        bodyJson
      );

      fs.writeFileSync(filePath, mp3Buffer);
      const kb = (mp3Buffer.length / 1024).toFixed(1);
      console.log(`  ✅ [${i + 1}/${phrases.length}] ${filename} (${kb} KB)`);
      generated++;

      // Rate limit: 500ms between calls
      if (i < phrases.length - 1) await sleep(500);
    } catch (err) {
      console.error(`  ❌ [${i + 1}/${phrases.length}] FAILED: ${err.message}`);
    }
  }

  // ── Write audioMap.js ────────────────────────────────────────
  const mapPath = path.join(ROOT, 'src', 'utils', 'audioMap.js');
  const mapLines = audioMapEntries.map(({ text, publicPath }) => {
    const escaped = text.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    return `  "${escaped}":\n    "${publicPath}",`;
  });

  const mapContent = `// ============================================================
// audioMap.js — AUTO-GENERATED by scripts/generate_audio.js
// DO NOT EDIT MANUALLY. Re-run the script to update.
// Maps exact narration text → pre-generated static MP3 paths.
// ============================================================

export const audioMap = {
${mapLines.join('\n\n')}
};
`;

  fs.writeFileSync(mapPath, mapContent, 'utf8');
  console.log(`\n📄 audioMap.js written → src/utils/audioMap.js`);
  console.log(`\n🎉 Done! Generated: ${generated}  Skipped: ${skipped}\n`);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
