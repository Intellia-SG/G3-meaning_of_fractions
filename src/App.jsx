import React from 'react';
import { useSessionStore, PHASES } from './store/sessionStore';
import { TopNav } from './components/TopNav';
import { NarrationBanner } from './components/NarrationBanner';
import { setMuted, stopNarration, clearSubtitle } from './utils/audio';
import './App.css';

import IntroScreen from './components/phases/IntroScreen';
import WonderPhase from './components/phases/WonderPhase';
import StoryPhase from './components/phases/StoryPhase';
import SimulatePhase from './components/phases/SimulatePhase';
import PlayPhase from './components/phases/PlayPhase';
import ReflectPhase from './components/phases/ReflectPhase';

const PHASE_MAP = {
  [PHASES.INTRO]:    IntroScreen,
  [PHASES.WONDER]:   WonderPhase,
  [PHASES.STORY]:    StoryPhase,
  [PHASES.SIMULATE]: SimulatePhase,
  [PHASES.PLAY]:     PlayPhase,
  [PHASES.REFLECT]:  ReflectPhase,
};

export default function App() {
  const {
    currentPhase,
    completedPhases,
    audioEnabled,
    setAudioEnabled,
    goToPhase,
    resetProgress,
    worldResults,
    reflectDone,
  } = useSessionStore();

  const PhaseComponent = PHASE_MAP[currentPhase] ?? IntroScreen;

  const completedMap = {
    wonder: completedPhases.includes(PHASES.WONDER),
    story: completedPhases.includes(PHASES.STORY),
    simulate: completedPhases.includes(PHASES.SIMULATE),
    play: worldResults.some((r) => r != null && r > 0),
    reflect: reflectDone,
  };

  const handleToggleMute = () => {
    const nextMuted = audioEnabled; // turning audioEnabled false means muted=true
    setAudioEnabled(!audioEnabled);
    setMuted(nextMuted);
    if (nextMuted) stopNarration();
  };

  const handleHome = () => {
    clearSubtitle();
    resetProgress();
  };

  const handleGoPhase = (key) => {
    stopNarration();
    goToPhase(key);
  };

  return (
    <div className="app-shell">
      {currentPhase !== PHASES.INTRO && (
        <TopNav
          phase={currentPhase}
          completed={completedMap}
          muted={!audioEnabled}
          onToggleMute={handleToggleMute}
          onHome={handleHome}
          onGoPhase={handleGoPhase}
        />
      )}

      <main className={`phase-content ${currentPhase === PHASES.INTRO ? 'intro-phase' : ''}`}>
        <PhaseComponent />
      </main>

      {currentPhase !== PHASES.INTRO && <NarrationBanner />}
    </div>
  );
}
