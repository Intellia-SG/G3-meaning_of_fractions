import React from 'react';
import { useSessionStore, PHASES } from './store/sessionStore';
import PhaseLayout   from './components/layout/PhaseLayout';
import IntroScreen   from './components/phases/IntroScreen';
import WonderPhase   from './components/phases/WonderPhase';
import StoryPhase    from './components/phases/StoryPhase';
import SimulatePhase from './components/phases/SimulatePhase';
import PlayPhase     from './components/phases/PlayPhase';
import ReflectPhase  from './components/phases/ReflectPhase';

const PHASE_MAP = {
  [PHASES.INTRO]:    IntroScreen,
  [PHASES.WONDER]:   WonderPhase,
  [PHASES.STORY]:    StoryPhase,
  [PHASES.SIMULATE]: SimulatePhase,
  [PHASES.PLAY]:     PlayPhase,
  [PHASES.REFLECT]:  ReflectPhase,
};

export default function App() {
  const { currentPhase } = useSessionStore();
  const PhaseComponent = PHASE_MAP[currentPhase] ?? IntroScreen;

  return (
    <PhaseLayout>
      <PhaseComponent />
    </PhaseLayout>
  );
}
