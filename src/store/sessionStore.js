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
  [PHASES.WONDER]:   { num: '01', label: 'Wonder',   icon: '🔍', color: '#2196F3', desc: 'Spark curiosity' },
  [PHASES.STORY]:    { num: '02', label: 'Story',    icon: '📖', color: '#FF9800', desc: 'Learn the concept' },
  [PHASES.SIMULATE]: { num: '03', label: 'Simulate', icon: '🧪', color: '#7B2FF7', desc: 'Explore & discover' },
  [PHASES.PLAY]:     { num: '04', label: 'Play',     icon: '🎮', color: '#43A047', desc: 'Challenge yourself' },
  [PHASES.REFLECT]:  { num: '05', label: 'Reflect',  icon: '📝', color: '#1565C0', desc: 'Make it yours' },
};

export const useSessionStore = create((set, get) => ({
  // Phase management
  currentPhase: PHASES.INTRO,
  phaseIndex: 0,
  completedPhases: [],

  // Audio
  audioEnabled: false,

  // Practice / Play state
  questions: [],
  currentQuestionIndex: 0,
  answers: [],
  score: 0,
  streak: 0,
  stars: 0,

  // Simulate state
  simScore: 0,

  // Actions
  advancePhase: () => {
    const currentIdx = get().phaseIndex;
    if (currentIdx < PHASE_ORDER.length - 1) {
      set({
        phaseIndex: currentIdx + 1,
        currentPhase: PHASE_ORDER[currentIdx + 1],
        completedPhases: [...new Set([...get().completedPhases, PHASE_ORDER[currentIdx]])],
      });
    }
  },

  setAudioEnabled: (v) => set({ audioEnabled: v }),

  submitAnswer: (answer) => {
    const { score, streak } = get();
    const isCorrect = answer.correct;
    set({
      answers: [...get().answers, answer],
      score: isCorrect ? score + 10 + (streak >= 3 ? 5 : 0) : score,
      streak: isCorrect ? streak + 1 : 0,
    });
  },

  initPractice: (questions) => {
    set({ questions, currentQuestionIndex: 0, answers: [], score: 0, streak: 0 });
  },

  nextQuestion: () => {
    const idx = get().currentQuestionIndex;
    if (idx < get().questions.length - 1) {
      set({ currentQuestionIndex: idx + 1 });
    } else {
      const pct = get().questions.length > 0 ? (get().score / (get().questions.length * 10)) * 100 : 0;
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
      set({ stars });
      get().advancePhase();
    }
  },
}));
