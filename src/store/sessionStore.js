import { create } from 'zustand';

export const PHASES = {
  INTRO:    'intro',
  WONDER:   'wonder',
  STORY:    'story',
  SIMULATE: 'simulate',
  PLAY:     'play',
  REFLECT:  'reflect',
};

export const PHASE_ORDER = [
  PHASES.INTRO,
  PHASES.WONDER,
  PHASES.STORY,
  PHASES.SIMULATE,
  PHASES.PLAY,
  PHASES.REFLECT,
];

export const PHASE_META = {
  [PHASES.INTRO]:    { num: '00', label: 'Intro',    icon: '🚀', color: '#FFC107', desc: 'Start your journey' },
  [PHASES.WONDER]:   { num: '01', label: 'Wonder',   icon: '🔍', color: '#c084fc', desc: 'Spark curiosity' },
  [PHASES.STORY]:    { num: '02', label: 'Story',    icon: '📖', color: '#fb923c', desc: 'Hear the tale' },
  [PHASES.SIMULATE]: { num: '03', label: 'Simulate', icon: '🧪', color: '#38bdf8', desc: 'Explore & discover' },
  [PHASES.PLAY]:     { num: '04', label: 'Practice', icon: '🎮', color: '#4ade80', desc: 'Test your skills' },
  [PHASES.REFLECT]:  { num: '05', label: 'Reflect',  icon: '📝', color: '#818cf8', desc: 'What did you learn?' },
};

export const useSessionStore = create((set, get) => ({
  currentPhase: PHASES.INTRO,
  phaseIndex: 0,
  completedPhases: [],
  audioEnabled: true,

  // Global Practice / Play stats across all worlds
  xp: 0,
  bestStreak: 0,
  worldResults: Array(6).fill(null), // stars (0-3) per world
  simActivitiesDone: {}, // tracks completed activities in SimulatePhase
  reflectDone: false,

  // Active quiz state
  questions: [],
  currentQuestionIndex: 0,
  answers: [],
  score: 0,
  streak: 0,
  stars: 0,

  goToPhase: (phaseKey) => {
    const idx = PHASE_ORDER.indexOf(phaseKey);
    if (idx >= 0) {
      set({ currentPhase: phaseKey, phaseIndex: idx });
    }
  },

  advancePhase: () => {
    const currentIdx = get().phaseIndex;
    const prevPhase = PHASE_ORDER[currentIdx];
    const nextCompleted = [...new Set([...get().completedPhases, prevPhase])];
    if (currentIdx < PHASE_ORDER.length - 1) {
      set({
        phaseIndex: currentIdx + 1,
        currentPhase: PHASE_ORDER[currentIdx + 1],
        completedPhases: nextCompleted,
      });
    } else {
      set({ completedPhases: nextCompleted, reflectDone: true });
    }
  },

  markPhaseCompleted: (phaseKey) => {
    set({ completedPhases: [...new Set([...get().completedPhases, phaseKey])] });
  },

  markSimActivityDone: (key) => {
    set((s) => ({ simActivitiesDone: { ...s.simActivitiesDone, [key]: true } }));
  },

  setAudioEnabled: (v) => set({ audioEnabled: v }),

  addXp: (pts) => set((s) => ({ xp: s.xp + pts })),

  recordWorldResult: (worldIndex, starsEarned, worldScore, worldBestStreak) => {
    set((s) => {
      const nextResults = [...s.worldResults];
      const prevStars = nextResults[worldIndex];
      nextResults[worldIndex] = prevStars == null ? starsEarned : Math.max(prevStars, starsEarned);
      const totalStars = nextResults.reduce((a, b) => a + (b || 0), 0);
      const anyDone = nextResults.some((r) => r != null && r > 0);
      return {
        worldResults: nextResults,
        stars: totalStars,
        bestStreak: Math.max(s.bestStreak, worldBestStreak || 0),
        score: s.xp,
        completedPhases: anyDone
          ? [...new Set([...s.completedPhases, PHASES.PLAY])]
          : s.completedPhases,
      };
    });
  },

  setReflectDone: (v) => set({ reflectDone: v }),

  resetProgress: () =>
    set({
      currentPhase: PHASES.INTRO,
      phaseIndex: 0,
      completedPhases: [],
      xp: 0,
      bestStreak: 0,
      worldResults: Array(6).fill(null),
      simActivitiesDone: {},
      reflectDone: false,
      questions: [],
      currentQuestionIndex: 0,
      answers: [],
      score: 0,
      streak: 0,
      stars: 0,
    }),

  submitAnswer: (answer) => {
    const { score, streak, bestStreak } = get();
    const isCorrect = answer.correct;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const pts = isCorrect ? 10 + (streak >= 2 ? 5 : 0) : 0;
    set({
      answers: [...get().answers, answer],
      score: score + pts,
      xp: get().xp + pts,
      streak: nextStreak,
      bestStreak: Math.max(bestStreak, nextStreak),
    });
    return pts;
  },

  initPractice: (questions) => {
    set({ questions, currentQuestionIndex: 0, answers: [], score: 0, streak: 0 });
  },

  nextQuestion: () => {
    const idx = get().currentQuestionIndex;
    if (idx < get().questions.length - 1) {
      set({ currentQuestionIndex: idx + 1 });
      return true;
    }
    return false;
  },
}));
