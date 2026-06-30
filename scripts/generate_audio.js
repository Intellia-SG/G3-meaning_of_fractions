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
  // ── IntroScreen ────────────────────────────────
  { text: "Lesson 3.1 · Introduction to fractions", style: 'statement' },
  { text: "Let's explore fractions!", style: 'encouragement' },
  { text: "Learn to share fairly, understand numerators and denominators, and discover the secrets of fractions!", style: 'statement' },

  // ── StoryPhase ────────────────────────────────
  { text: "Long ago, in the enchanted Kingdom of Kake, there lived a generous King who had the most magnificent pizza in all the land. Every evening, he would share this pizza with his 4 loyal royal guards who protected the castle.", style: 'statement' },
  { text: "Here, guards! I have cut the pizza for you all!", style: 'statement' },
  { text: "But the King had a terrible habit — he cut without thinking! Mike's slice was enormous, Priya's was barely a crumb, and the other guards got something in between. The guards were furious!", style: 'statement' },
  { text: "Your Majesty, I have discovered the ancient art of FRACTIONS — the only way to share perfectly equally!", style: 'statement' },
  { text: "A young scholar named Zara had been studying in the royal library for years. She rushed to the throne room with a glowing magical scroll covered in mysterious numbers and symbols.", style: 'statement' },
  { text: "The BOTTOM number tells us how many equal pieces to cut. The TOP number tells us how many pieces someone gets!", style: 'statement' },
  { text: "Zara drew a pizza and showed the King: \"If we have 4 guards, we cut the pizza into 4 EQUAL parts. Each guard gets 1 part. We write this as 1/4 — one out of four.\"", style: 'statement' },
  { text: "Now I understand! Equal parts — that is the magic of fractions! Every guard gets exactly 1/4 of the pizza!", style: 'statement' },
  { text: "The King carefully cut the pizza into 4 EQUAL slices. Every guard got exactly the same amount. The kingdom erupted in cheers! From that day forward, fractions brought fairness to the Kingdom of Kake.", style: 'statement' },
  { text: "A FRACTION is a way to describe equal parts of a whole thing.", style: 'statement' },
  { text: "In 3/4: the bottom 4 equals total equal slices. The top 3 equals slices we take.", style: 'statement' },
  { text: "Fractions equal parts of a whole. Fair sharing made magical!", style: 'celebration' },

  // ── WonderPhase ────────────────────────────────
  { text: "Something is very wrong in the Kingdom of Kake…", style: 'statement' },
  { text: "The King tried to share a giant pizza with his 4 royal guards — but something went terribly wrong.", style: 'statement' },
  { text: "The guards are furious!", style: 'emphasis' },
  { text: "Mike got a HUGE slice. Priya got a TINY sliver. Lucas and Aisha got something in between. They're all getting different amounts!", style: 'statement' },
  { text: "Why is everyone getting different amounts?", style: 'question' },
  { text: "What if we could split ANYTHING perfectly equally?", style: 'question' },
  { text: "What secret rule could the king use to make sure EVERY guard gets exactly the SAME amount?", style: 'question' },
  { text: "This magical rule has a name… and you're about to discover it.", style: 'statement' },

  // ── LearnPhaseA ────────────────────────────────
  { text: "When we split something into equal parts, each part has a special name — a fraction!", style: 'statement' },
  { text: "A fraction tells us how many equal parts we're talking about out of the whole thing.", style: 'statement' },
  { text: "Let's look at this rectangle split into four equal parts. Each part is called one quarter.", style: 'statement' },
  { text: "The key word is EQUAL — all the parts must be exactly the same size!", style: 'emphasis' },

  // ── LearnPhaseB ────────────────────────────────
  { text: "Every fraction has two numbers, and I'm going to tell you about them!", style: 'statement' },
  { text: "The number on the BOTTOM is called the denominator. It tells us how many equal parts the whole is split into.", style: 'statement' },
  { text: "The number on the TOP is called the numerator. It tells us how many parts we're counting.", style: 'statement' },
  { text: "So in the fraction 3/4 — the denominator is 4, split into 4 parts, and the numerator is 3, we have 3 of them!", style: 'statement' },

  // ── LearnPhaseC ────────────────────────────────
  { text: "Look around — fractions are everywhere! Tap any item to reveal its fraction. A chocolate bar, a glass of juice, a clock…", style: 'instruction' },

  // ── SimulatePhase (existing) ───────────────────
  { text: "Welcome to the Simulation Lab! Here you will discover how fractions really work by playing with them yourself. Let's explore together!", style: 'statement' },
  { text: "Drag the slider to cut the pizza into more pieces. Watch what happens to each slice as you add more!", style: 'instruction' },
  { text: "More slices means each slice gets smaller! That is the secret of fractions — the bigger the denominator, the smaller each piece.", style: 'emphasis' },
  { text: "Tap the slices to shade them. Your goal is to show the fraction on screen by shading exactly the right number of pieces!", style: 'instruction' },
  { text: "You mastered counting fractions! The numerator counts the shaded pieces, and the denominator tells us the total number of equal parts.", style: 'encouragement' },
  { text: "Which fraction is bigger? Look at the two pizzas carefully, then tap the one you think shows more!", style: 'instruction' },
  { text: "You understand fraction sizes! When the denominator is the same, more pieces means a bigger fraction. When the denominator is different, you have to think about the size of each piece.", style: 'emphasis' },
  { text: "Press the Build button and watch the fraction come to life, one piece at a time!", style: 'instruction' },
  { text: "Amazing! You can build any fraction! You have now explored The Splitter, The Counter, The Comparer, and The Builder. You are a fraction expert!", style: 'celebration' },

  // ── PlayPhase / PracticePhase (Static only) ────
  { text: "Each world has its own fraction adventures. Complete them all!", style: 'statement' },
  { text: "You conquered Pizza Palace!", style: 'celebration' },
  { text: "You conquered Fraction Castle!", style: 'celebration' },
  { text: "You conquered Space Station!", style: 'celebration' },
  { text: "You conquered Ocean Adventure!", style: 'celebration' },

  // ── ReflectPhase ────────────────────────────────
  { text: "You Did It!", style: 'celebration' },
  { text: "A fraction describes EQUAL parts of a whole", style: 'statement' },
  { text: "The DENOMINATOR tells us how many equal parts", style: 'statement' },
  { text: "The NUMERATOR tells us how many parts we have", style: 'statement' },
  { text: "Fractions are everywhere — food, time, money!", style: 'statement' },
  { text: "Bigger denominator equals smaller each piece", style: 'statement' },

  // ── CelebratePhase ──────────────────────────────
  { text: "Fraction Finder!", style: 'celebration' },
  { text: "You completed the Fraction Festival!", style: 'celebration' },
  { text: "Perfect! You're a true Fraction Finder!", style: 'celebration' },
  { text: "Great work! You've mastered fractions!", style: 'celebration' },
  { text: "Well done! Keep practising to be a Fraction Finder!", style: 'encouragement' },
  { text: "Good try! Fractions take practice — try again!", style: 'encouragement' },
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
