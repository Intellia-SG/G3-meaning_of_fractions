import React, { useState, useEffect } from 'react';
import { subscribeSubtitles, speakSegment } from '../utils/audio';

export function NarrationBanner() {
  const [narration, setNarration] = useState({ text: '', isPlaying: false });

  useEffect(() => {
    const unsubscribe = subscribeSubtitles((state) => {
      setNarration(state);
    });
    return unsubscribe;
  }, []);

  if (!narration.text) return null;

  return (
    <div className="fixed bottom-1.5 left-1/2 -translate-x-1/2 w-[94%] max-w-3xl z-50 pointer-events-auto fade-in-up">
      <div className="bg-[#0b0520]/95 border border-amber-400/55 rounded-xl px-3 py-1.5 shadow-[0_0_20px_rgba(250,204,21,0.3)] backdrop-blur-md flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 shrink-0">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
              narration.isPlaying
                ? 'bg-amber-400 text-slate-950 animate-pulse shadow-[0_0_12px_rgba(250,204,21,0.8)]'
                : 'bg-white/15 text-slate-200'
            }`}
          >
            {narration.isPlaying ? '🔊' : '🗣️'}
          </div>
          <span className="text-[11px] font-display font-black text-amber-300 tracking-wider uppercase hidden sm:inline">
            Voice
          </span>
        </div>

        <p className="text-slate-100 text-xs sm:text-sm font-bold text-center flex-1 leading-tight px-1 font-body truncate">
          "{narration.text}"
        </p>

        <div className="flex items-center shrink-0">
          <button
            onClick={() => speakSegment({ text: narration.text })}
            title="Replay Voice Narration"
            aria-label="Replay voice narration"
            className="w-7 h-7 rounded-lg bg-purple-900/90 hover:bg-purple-800 border border-purple-400/50 text-amber-300 flex items-center justify-center text-xs cursor-pointer transition hover:scale-105"
          >
            🔁
          </button>
        </div>
      </div>
    </div>
  );
}
