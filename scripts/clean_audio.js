// ============================================================
// scripts/clean_audio.js
//
// Utility script to maintain a clean repository by removing
// orphaned .mp3 files that are no longer referenced in audioMap.js.
//
// USAGE:
//   node scripts/clean_audio.js
// ============================================================

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const AUDIO_DIR = path.join(ROOT, 'public', 'assets', 'audio');

async function main() {
  console.log('🧹 Cleaning orphaned audio files...\n');

  // Load the current audio map
  const mapPath = path.join(ROOT, 'src', 'utils', 'audioMap.js');
  if (!fs.existsSync(mapPath)) {
    console.error('❌ audioMap.js not found. Run generate_audio.js first.');
    process.exit(1);
  }

  // Parse the Map using a simple regex to avoid needing to transpile ES modules
  const mapContent = fs.readFileSync(mapPath, 'utf8');
  const referencedPaths = new Set();
  
  // Match the string values assigned as paths
  const pathRegex = /"(\/assets\/audio\/[^"]+\.mp3)"/g;
  let match;
  while ((match = pathRegex.exec(mapContent)) !== null) {
    referencedPaths.add(match[1]);
  }

  console.log(`📌 Found ${referencedPaths.size} referenced audio files in audioMap.js`);

  // Scan the actual directory
  if (!fs.existsSync(AUDIO_DIR)) {
    console.log('✅ Audio directory does not exist. Nothing to clean.');
    return;
  }

  const files = fs.readdirSync(AUDIO_DIR).filter(f => f.endsWith('.mp3'));
  console.log(`📁 Found ${files.length} .mp3 files in public/assets/audio/`);

  let deleted = 0;
  for (const file of files) {
    const publicPath = `/assets/audio/${file}`;
    if (!referencedPaths.has(publicPath)) {
      const fullPath = path.join(AUDIO_DIR, file);
      fs.unlinkSync(fullPath);
      console.log(`  🗑️  Deleted orphaned file: ${file}`);
      deleted++;
    }
  }

  console.log(`\n🎉 Cleanup complete! Deleted ${deleted} orphaned files.\n`);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
