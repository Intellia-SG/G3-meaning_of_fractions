import React, { useEffect, useState, useRef } from 'react';
import { useSessionStore } from '../../store/sessionStore';
import { BgSymbols } from '../TopNav';
import ShapeCanvas from '../ui/ShapeCanvas';
import FractionBar from '../ui/FractionBar';
import { narrate, stopNarration, say, celebrate, cheer, instruct } from '../../utils/audio';
import '../../styles/PlayPhase.css';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function buildUniqueFractionOpts(n, d) {
  const correct = `${n}/${d}`;
  const candidates = [
    `${d}/${n}`,
    `${Math.max(1, n - 1)}/${d}`,
    `${Math.min(d - 1, n + 1)}/${d}`,
    `${n}/${d + 1}`,
    `${n}/${Math.max(n + 1, d - 1)}`,
    `1/${d === 2 ? 4 : 2}`,
    `3/${d === 4 ? 8 : 4}`,
    `2/${d === 5 ? 6 : 5}`,
  ];
  const set = new Set([correct]);
  for (const c of candidates) {
    if (set.size >= 4) break;
    const [cn, cd] = c.split('/').map(Number);
    if (cn >= 1 && cd >= 2 && !(cn === n && cd === d)) {
      set.add(c);
    }
  }
  return shuffle(Array.from(set));
}

function buildUniqueNumberOpts(correctNum, poolNums) {
  const set = new Set([String(correctNum)]);
  for (const p of poolNums) {
    if (set.size >= 4) break;
    if (p >= 1) set.add(String(p));
  }
  let extra = 1;
  while (set.size < 4) {
    set.add(String(extra++));
  }
  return shuffle(Array.from(set));
}

const WORLDS = [
  { id: 'pizza',   name: 'Pizza Palace',      icon: '🍕', range: 'Q1–8',   desc: 'Share pizzas fairly!',   accent: '#fb923c' },
  { id: 'bakery',  name: 'Royal Bakery',      icon: '🍰', range: 'Q9–16',  desc: 'Cakes & equal shapes!',  accent: '#f472b6' },
  { id: 'library', name: "Zara's Library",    icon: '📚', range: 'Q17–24', desc: 'Top & bottom numbers!',  accent: '#38bdf8' },
  { id: 'garden',  name: 'Castle Garden',     icon: '🌹', range: 'Q25–32', desc: 'Fractions in nature!',   accent: '#4ade80' },
  { id: 'banquet', name: 'Banquet Table',     icon: '🍎', range: 'Q33–40', desc: 'Count real-world sets!', accent: '#facc15' },
  { id: 'crown',   name: 'Champion Citadel',  icon: '👑', range: 'Q41–48', desc: 'Compare & master all!',  accent: '#c084fc' },
];

const DENOMS = [2, 3, 4, 5, 6, 8];
const NAMES = ['Mike', 'Priya', 'Lucas', 'Aisha', 'Zara', 'John'];
const SHAPES = ['circle', 'rectangle', 'square'];

function buildWorldQuestions(worldId, count = 8) {
  return Array.from({ length: count }, (_, i) => {
    const d = pick(DENOMS);
    const n = rand(1, d - 1);
    const name = pick(NAMES);
    const shape = pick(SHAPES);

    if (worldId === 'pizza') {
      const mode = i % 3;
      if (mode === 0) {
        return {
          id: i,
          type: 'shape',
          shape: 'circle',
          n,
          d,
          prompt: `${name} cut a pizza into ${d} equal slices and ate ${n}. What fraction did ${name} eat?`,
          correct: `${n}/${d}`,
          options: buildUniqueFractionOpts(n, d),
          explanation: `${n} eaten slices (top) out of ${d} equal slices (bottom) = ${n}/${d}.`,
        };
      }
      if (mode === 1) {
        return {
          id: i,
          type: 'shape',
          shape: 'circle',
          n: 1,
          d,
          prompt: `${d} royal guards share 1 whole pizza equally. What fraction does EACH guard get?`,
          correct: `1/${d}`,
          options: buildUniqueFractionOpts(1, d),
          explanation: `1 slice out of ${d} equal slices = 1/${d} for each guard!`,
        };
      }
      const left = d - n;
      return {
        id: i,
        type: 'shape',
        shape: 'circle',
        n: left,
        d,
        prompt: `A pizza had ${d} equal slices. ${n} slices were eaten. Look at the remaining slices — what fraction is LEFT?`,
        correct: `${left}/${d}`,
        options: buildUniqueFractionOpts(left, d),
        explanation: `${d} − ${n} = ${left} slices left out of ${d} equal slices = ${left}/${d}.`,
      };
    }

    if (worldId === 'bakery') {
      if (i % 4 === 3) {
        const isEqual = i % 2 === 1;
        return {
          id: i,
          type: 'shape',
          shape: isEqual ? 'rectangle' : 'unequal',
          n: 0,
          d: isEqual ? pick([3, 4]) : 4,
          prompt: 'True or False: This cake is cut into EQUAL fractions.',
          correct: isEqual ? 'True' : 'False',
          options: ['True', 'False'],
          explanation: isEqual
            ? 'True! Every piece is the exact same size.'
            : 'False! The pieces are different sizes, so they are NOT equal fractions.',
        };
      }
      return {
        id: i,
        type: 'shape',
        shape,
        n,
        d,
        prompt: 'What fraction of this royal treat is shaded?',
        correct: `${n}/${d}`,
        options: buildUniqueFractionOpts(n, d),
        explanation: `${n} shaded parts (numerator) out of ${d} equal parts (denominator) = ${n}/${d}.`,
      };
    }

    if (worldId === 'library') {
      if (i % 3 === 0) {
        return {
          id: i,
          type: 'text',
          prompt: `In the fraction ${n}/${d}, which number is the NUMERATOR (parts we take)?`,
          correct: `${n}`,
          options: buildUniqueNumberOpts(n, [d, n + 1, n - 1, d + 1, 1, 2]),
          explanation: `The TOP number (${n}) is the numerator — it counts how many parts we take.`,
        };
      }
      if (i % 3 === 1) {
        return {
          id: i,
          type: 'text',
          prompt: `In the fraction ${n}/${d}, which number is the DENOMINATOR (total equal parts)?`,
          correct: `${d}`,
          options: buildUniqueNumberOpts(d, [n, d + 1, d - 1, n + 2, 4, 6]),
          explanation: `The BOTTOM number (${d}) is the denominator — it tells the total equal parts.`,
        };
      }
      return {
        id: i,
        type: 'image',
        image: '/assets/images/safari_library_shelf.jpg',
        prompt: "Look at Zara's bookshelf (2 green books and 4 blue books). What fraction of the 6 books are GREEN?",
        correct: '2/6',
        options: buildUniqueFractionOpts(2, 6),
        explanation: 'There are 2 green books out of 6 total books = 2/6!',
      };
    }

    if (worldId === 'garden') {
      if (i % 2 === 0) {
        return {
          id: i,
          type: 'image',
          image: '/assets/images/safari_garden_bed.jpg',
          prompt: 'Look at the castle planter (3 red roses and 3 yellow sunflowers). What fraction of the 6 flowers are RED ROSES?',
          correct: '3/6',
          options: buildUniqueFractionOpts(3, 6),
          explanation: '3 red roses out of 6 total flowers = 3/6!',
        };
      }
      const total = pick([4, 5, 6, 8]);
      const part = rand(1, total - 1);
      return {
        id: i,
        type: 'shape',
        shape: 'rectangle',
        n: part,
        d: total,
        prompt: `A garden bed has ${total} equal plots. ${name} planted roses in ${part} of them. What fraction has roses?`,
        correct: `${part}/${total}`,
        options: buildUniqueFractionOpts(part, total),
        explanation: `${part} plots with roses out of ${total} equal plots = ${part}/${total}.`,
      };
    }

    if (worldId === 'banquet') {
      if (i % 2 === 0) {
        return {
          id: i,
          type: 'image',
          image: '/assets/images/safari_fruit_table.jpg',
          prompt: 'Look at the banquet table (3 red apples and 2 oranges). What fraction of the fruits are APPLES?',
          correct: '3/5',
          options: buildUniqueFractionOpts(3, 5),
          explanation: '3 red apples out of 5 total fruits = 3/5!',
        };
      }
      return {
        id: i,
        type: 'image',
        image: '/assets/images/safari_bakery_tray.jpg',
        prompt: 'Look at the bakery tray (5 pink cupcakes and 3 chocolate cupcakes). What fraction are PINK cupcakes?',
        correct: '5/8',
        options: buildUniqueFractionOpts(5, 8),
        explanation: '5 pink cupcakes out of 8 total cupcakes = 5/8!',
      };
    }

    // crown world: comparisons & mastery
    const pairs = [
      { q: 'Which fraction gives you a BIGGER slice of the same pizza?', a: '1/2', b: '1/4', ans: '1/2', opts: ['1/2', '1/4', 'They are equal', '1/8'], exp: '1/2 is bigger! Fewer cuts mean each slice is larger.' },
      { q: 'Which fraction is BIGGER: 5/8 or 2/8?', a: '5/8', b: '2/8', ans: '5/8', opts: ['5/8', '2/8', 'They are equal', '1/8'], exp: 'Both have 8 slices — 5 slices is more than 2 slices!' },
      { q: 'Which fraction is EQUAL to ½ (half of a pizza)?', a: '2/4', b: '1/4', ans: '2/4', opts: ['2/4', '1/4', '3/4', '1/3'], exp: '2 out of 4 equal slices covers half the pizza, just like 1/2!' },
      { q: 'Which fraction is SMALLER: 1/3 or 1/6?', a: '1/6', b: '1/3', ans: '1/6', opts: ['1/6', '1/3', 'They are equal', '2/3'], exp: '1/6 is smaller because cutting into 6 pieces makes each piece tinier!' },
    ];
    const p = pairs[i % pairs.length];
    return {
      id: i,
      type: 'text',
      prompt: p.q,
      correct: p.ans,
      options: shuffle(p.opts),
      explanation: p.exp,
    };
  });
}

function WorldSelector({ worldResults, onSelect, onGoReflect, xp }) {
  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);
  const completedCount = worldResults.filter((r) => r != null && r > 0).length;
  const allCompleted = completedCount === WORLDS.length;

  useEffect(() => {
    narrate([say('Each world has its own fraction adventures. Complete them all!')]);
    return () => stopNarration();
  }, []);

  return (
    <div className="play-map-wrap select-none">
      <BgSymbols />

      <div className="play-map-card glass-card fade-in-up">
        <div className="phase-band phase-band--play mb-0" />

        <div className="w-full flex items-center justify-between flex-wrap gap-2 px-1">
          <div>
            <h2 className="text-lg sm:text-2xl font-display font-extrabold text-emerald-300 m-0 leading-tight">
              Kingdom Fraction Worlds
            </h2>
            <span className="text-xs sm:text-sm font-bold text-slate-300">
              6 Real-World Quests · Score 4/8 to Unlock Next World (⭐ {xp} XP)
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="bg-[#10072a] border border-emerald-400/40 rounded-full px-3 sm:px-4 py-1 flex items-center gap-1.5 shadow">
              <span className="text-amber-400 text-sm sm:text-base">⭐</span>
              <span className="font-display font-bold text-white text-xs sm:text-sm">
                {totalStars} / {WORLDS.length * 3}
              </span>
            </div>

            {allCompleted && (
              <button onClick={onGoReflect} className="btn btn-primary btn-sm">
                Go to Reflect 📝
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full my-auto">
          {WORLDS.map((w, idx) => {
            const isUnlocked = idx === 0 || (worldResults[idx - 1] != null && worldResults[idx - 1] > 0);
            const stars = worldResults[idx];

            return (
              <div
                key={w.id}
                onClick={() => isUnlocked && onSelect(idx)}
                className={`p-3 sm:p-4 rounded-2xl border-2 flex flex-col items-center justify-between text-center transition-all duration-200 min-h-[128px] ${
                  isUnlocked
                    ? 'bg-[#14082c]/95 border-emerald-400/40 hover:border-emerald-300 hover:scale-[1.03] cursor-pointer shadow-lg'
                    : 'bg-[#100724]/45 border-white/10 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="w-full flex items-center justify-between text-xs font-extrabold text-slate-300">
                  <span className="bg-white/10 px-2 py-0.5 rounded">W{idx + 1}</span>
                  <span className="text-emerald-300 font-mono">{w.range}</span>
                </div>

                <span className="text-3xl sm:text-4xl my-1 drop-shadow">{isUnlocked ? w.icon : '🔒'}</span>

                <div>
                  <div className="font-display font-bold text-white text-sm sm:text-base leading-tight">
                    {w.name}
                  </div>
                  <div className="text-xs text-slate-300 font-bold mt-0.5">{w.desc}</div>
                </div>

                <div className="mt-1">
                  {isUnlocked ? (
                    stars != null && stars > 0 ? (
                      <span className="text-amber-400 text-sm font-black tracking-wider">
                        {'★'.repeat(stars)}{'☆'.repeat(3 - stars)}
                      </span>
                    ) : (
                      <span className="text-emerald-400 text-xs font-extrabold">Play →</span>
                    )
                  ) : (
                    <span className="text-slate-400 text-xs font-bold">Locked</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function WorldQuiz({ worldIndex, onFinish, onBack }) {
  const world = WORLDS[worldIndex];
  const { addXp, audioEnabled } = useSessionStore();
  const [questions, setQuestions] = useState(() => buildWorldQuestions(world.id, 8));
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [bestWorldStreak, setBestWorldStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [worldScore, setWorldScore] = useState(0);
  const [popupState, setPopupState] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    setQuestions(buildWorldQuestions(world.id, 8));
    setQIndex(0);
    setSelectedOpt(null);
    setLives(3);
    setStreak(0);
    setBestWorldStreak(0);
    setCorrectCount(0);
    setWorldScore(0);
    setPopupState(null);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      stopNarration();
    };
  }, [world.id]);

  const restartQuiz = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setQuestions(buildWorldQuestions(world.id, 8));
    setQIndex(0);
    setSelectedOpt(null);
    setLives(3);
    setStreak(0);
    setBestWorldStreak(0);
    setCorrectCount(0);
    setWorldScore(0);
    setPopupState(null);
  };

  const q = questions[qIndex];
  const isGameOver = lives <= 0;
  const progressPercent = Math.round(((qIndex + 1) / questions.length) * 100);

  const handleOptionClick = (opt) => {
    if (selectedOpt != null || isGameOver || popupState != null) return;
    setSelectedOpt(opt);
    const isCorrect = opt === q.correct;

    let updatedLives = lives;
    let updatedCorrect = correctCount;
    let updatedBestStreak = bestWorldStreak;
    let updatedScore = worldScore;

    if (isCorrect) {
      const nextStreak = streak + 1;
      const pts = 10 + (streak >= 2 ? 5 : 0);
      updatedCorrect = correctCount + 1;
      updatedBestStreak = Math.max(bestWorldStreak, nextStreak);
      updatedScore = worldScore + pts;
      setCorrectCount(updatedCorrect);
      setStreak(nextStreak);
      setBestWorldStreak(updatedBestStreak);
      setWorldScore(updatedScore);
      addXp(pts);
      if (audioEnabled) narrate([cheer('Awesome!')]);
      setPopupState({ type: 'correct', title: 'Correct! 🎉', text: q.explanation });
    } else {
      updatedLives = lives - 1;
      setLives(updatedLives);
      setStreak(0);
      if (audioEnabled) narrate([instruct('Not quite!')]);
      setPopupState({ type: 'incorrect', title: 'Not quite!', text: q.explanation });
    }

    timerRef.current = setTimeout(() => {
      setPopupState(null);
      if (updatedLives > 0) {
        if (qIndex < questions.length - 1) {
          setQIndex((i) => i + 1);
          setSelectedOpt(null);
        } else {
          let stars = 0;
          if (updatedCorrect >= 7) stars = 3;
          else if (updatedCorrect >= 6) stars = 2;
          else if (updatedCorrect >= 4) stars = 1;
          onFinish(worldIndex, stars, updatedScore, updatedBestStreak);
        }
      }
    }, 1150);
  };

  return (
    <div className="play-wrap select-none">
      <BgSymbols />

      {popupState && !isGameOver && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 fade-in-up">
          <div
            className={`w-80 sm:w-96 rounded-2xl p-5 shadow-2xl flex flex-col items-center text-center border-2 border-white/20 ${
              popupState.type === 'correct'
                ? 'bg-gradient-to-b from-emerald-600 to-green-800 text-white shadow-[0_0_40px_rgba(52,211,153,0.5)]'
                : 'bg-gradient-to-b from-rose-600 to-red-800 text-white shadow-[0_0_40px_rgba(244,63,94,0.5)]'
            }`}
          >
            <span className="text-5xl mb-2 drop-shadow">
              {popupState.type === 'correct' ? '🎉' : '🥺'}
            </span>
            <h3 className="font-display font-extrabold text-2xl text-white mb-1">{popupState.title}</h3>
            <p className="font-bold text-sm text-slate-100 leading-relaxed">{popupState.text}</p>
          </div>
        </div>
      )}

      <div className="w-full max-w-3xl flex flex-col items-center fade-in-up">
        <div className="play-top-bar">
          <div className="play-topic-compact">
            <button onClick={onBack} className="topic-mini-btn">← Worlds</button>
            <span className="topic-name">
              <span>{world.icon}</span> {world.name}
            </span>
          </div>

          <div className="play-hud-compact">
            <div className="hud-pill-mini">⭐ {worldScore}</div>
            <div className="flex items-center gap-1">
              {[1, 2, 3].map((h) => (
                <span key={h} className="text-base sm:text-lg">{h <= lives ? '❤️' : '🖤'}</span>
              ))}
            </div>
            <div className="hud-pill-mini">🔥 {streak}x</div>
            <div className="hud-pill-mini q-num">Q {qIndex + 1}/{questions.length}</div>
          </div>
        </div>

        <div className="play-progress-line">
          <div className="play-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>

        {isGameOver ? (
          <div className="w-full glass-card p-6 flex flex-col items-center justify-center text-center gap-3 fade-in-up my-auto">
            <span className="text-5xl drop-shadow">🥺</span>
            <h3 className="font-display font-extrabold text-rose-400 text-2xl">Out of Hearts!</h3>
            <p className="font-bold text-slate-200 text-sm max-w-md leading-relaxed">
              Scholar Zara says: "No worries! Fractions take practice. Try this world again!"
            </p>
            <div className="flex items-center gap-3 mt-1">
              <button onClick={restartQuiz} className="btn btn-primary btn-sm">🔁 Retry World</button>
              <button onClick={onBack} className="btn btn-outline btn-sm">🚪 Back to Worlds</button>
            </div>
          </div>
        ) : (
          <div className="w-full glass-card p-4 sm:p-5 flex flex-col items-center gap-3 relative mt-2">
            <div className="bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-display font-extrabold text-xs px-4 py-1 rounded-full shadow absolute -top-3 uppercase tracking-wider">
              ✦ FRACTION QUEST
            </div>

            {q.type === 'shape' && q.shape !== 'unequal' && (
              <div className="mt-1 shrink-0">
                <ShapeCanvas shape={q.shape} denominator={q.d} numerator={q.n} size={135} />
              </div>
            )}

            {q.type === 'shape' && q.shape === 'unequal' && (
              <div className="mt-1 shrink-0">
                <svg width="180" height="100" viewBox="0 0 180 100">
                  <rect x="10" y="16" width="160" height="68" rx="8" fill="#1e1b4b" stroke="#fb923c" strokeWidth="3" />
                  <rect x="10" y="16" width="75" height="68" fill="rgba(251,146,60,0.45)" stroke="#0f0a2a" strokeWidth="2.5" />
                  <rect x="85" y="16" width="22" height="68" fill="rgba(255,255,255,0.08)" stroke="#0f0a2a" strokeWidth="2.5" />
                  <rect x="107" y="16" width="43" height="68" fill="rgba(255,255,255,0.08)" stroke="#0f0a2a" strokeWidth="2.5" />
                  <rect x="150" y="16" width="20" height="68" fill="rgba(255,255,255,0.08)" stroke="#0f0a2a" strokeWidth="2.5" />
                </svg>
              </div>
            )}

            {q.type === 'image' && (
              <div className="mt-1 w-full max-w-xs rounded-xl overflow-hidden border-2 border-amber-300/40 shadow-lg">
                <img src={q.image} alt="Question visual" className="w-full h-32 object-cover" />
              </div>
            )}

            <p className="font-display font-bold text-white text-base sm:text-lg md:text-xl max-w-2xl text-center leading-snug mt-1">
              {q.prompt}
            </p>

            <div className="options-grid mt-1">
              {q.options.map((opt, idx) => {
                let optState = '';
                if (selectedOpt != null) {
                  if (opt === q.correct) optState = 'correct';
                  else if (opt === selectedOpt) optState = 'wrong';
                  else optState = 'disabled';
                }
                const isFraction = typeof opt === 'string' && opt.includes('/');
                const [on, od] = isFraction ? opt.split('/').map(Number) : [];

                return (
                  <button
                    key={idx}
                    disabled={selectedOpt != null}
                    onClick={() => handleOptionClick(opt)}
                    className={`option-btn ${optState}`}
                    style={{ minHeight: isFraction ? 78 : 54 }}
                  >
                    {isFraction ? <FractionBar numerator={on} denominator={od} /> : opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function WorldComplete({ worldIndex, stars, worldScore, onContinue, onRetry }) {
  const world = WORLDS[worldIndex];
  useEffect(() => {
    narrate([celebrate(`You conquered ${world.name}!`)]);
    return () => stopNarration();
  }, [world.name]);

  return (
    <div className="play-done-wrap select-none">
      <BgSymbols />
      <div className="glass-card p-6 sm:p-8 flex flex-col items-center text-center gap-4 max-w-md w-full fade-in-up">
        <div className="text-5xl">🏆</div>
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-amber-300">
          {world.icon} {world.name} Complete!
        </h2>
        <div className="text-3xl tracking-widest text-amber-400">
          {'★'.repeat(stars)}{'☆'.repeat(3 - stars)}
        </div>
        <div className="bg-white/10 border border-white/15 rounded-2xl px-6 py-3">
          <div className="text-xs uppercase font-bold text-slate-300">World Score</div>
          <div className="font-display font-extrabold text-3xl text-emerald-300">⭐ {worldScore}</div>
        </div>
        {stars === 0 && (
          <p className="text-sm font-bold text-rose-300">
            Score at least 4/8 correct to unlock the next world!
          </p>
        )}
        <div className="flex gap-3 flex-wrap justify-center mt-2">
          <button onClick={onRetry} className="btn btn-outline btn-sm">🔁 Replay</button>
          <button onClick={onContinue} className="btn btn-primary btn-sm">
            {worldIndex === WORLDS.length - 1 && stars > 0 ? 'Go to Reflect 📝' : '🗺️ World Map →'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PlayPhase() {
  const { worldResults, recordWorldResult, advancePhase, xp } = useSessionStore();
  const [view, setView] = useState('selector'); // selector | quiz | complete
  const [activeWorldIdx, setActiveWorldIdx] = useState(0);
  const [lastStars, setLastStars] = useState(0);
  const [lastScore, setLastScore] = useState(0);

  const handleSelectWorld = (idx) => {
    setActiveWorldIdx(idx);
    setView('quiz');
  };

  const handleQuizFinish = (idx, stars, score, bestStreak) => {
    recordWorldResult(idx, stars, score, bestStreak);
    setLastStars(stars);
    setLastScore(score);
    setView('complete');
  };

  const handleContinueFromComplete = () => {
    const allDone = worldResults.every((r) => r != null && r > 0);
    if (activeWorldIdx === WORLDS.length - 1 && allDone) {
      advancePhase();
    } else {
      setView('selector');
    }
  };

  if (view === 'quiz') {
    return (
      <WorldQuiz
        worldIndex={activeWorldIdx}
        onFinish={handleQuizFinish}
        onBack={() => setView('selector')}
      />
    );
  }

  if (view === 'complete') {
    return (
      <WorldComplete
        worldIndex={activeWorldIdx}
        stars={lastStars}
        worldScore={lastScore}
        onContinue={handleContinueFromComplete}
        onRetry={() => setView('quiz')}
      />
    );
  }

  return (
    <WorldSelector
      worldResults={worldResults}
      xp={xp}
      onSelect={handleSelectWorld}
      onGoReflect={advancePhase}
    />
  );
}
