import React, { useState, useEffect } from 'react';
import { useSessionStore } from '../../store/sessionStore';
import { BgSymbols } from '../TopNav';
import { narrate, stopNarration, say } from '../../utils/audio';
import Station1Cutter from '../simulations/Station1Cutter';
import Station2Builder from '../simulations/Station2Builder';
import Station3Safari from '../simulations/Station3Safari';
import '../../styles/SimulatePhase.css';
import '../../styles/Stations.css';

const STATIONS = [
  { id: 1, name: 'Station 1: Fair Feast Cutter', icon: '🍕' },
  { id: 2, name: 'Station 2: Kitchen Builder',   icon: '🍰' },
  { id: 3, name: 'Station 3: Royal Safari',      icon: '🔍' },
];

const ACTIVITY_META = {
  1: [
    { title: 'Activity 1: Royal Guard Pizza Feast', icon: '🍕' },
    { title: 'Activity 2: Royal Chocolate Bar',     icon: '🍫' },
    { title: 'Activity 3: Castle Ribbon Strips',    icon: '🎀' },
  ],
  2: [
    { title: "Activity 1: Zara's Pizza Orders",     icon: '🍕' },
    { title: 'Activity 2: Royal Sheet Cake Glaze',  icon: '🍰' },
    { title: 'Activity 3: Royal Berry-Juice Jug',   icon: '🧃' },
  ],
  3: [
    { title: 'Activity 1: Fruit & Cupcake Safari',  icon: '🍎' },
    { title: 'Activity 2: Library & Garden Safari', icon: '📚' },
    { title: 'Activity 3: Fair Share Balance Scale',icon: '⚖️' },
  ],
};

export default function SimulatePhase() {
  const advancePhase = useSessionStore((s) => s.advancePhase);
  const audioEnabled = useSessionStore((s) => s.audioEnabled);
  const markSimActivityDone = useSessionStore((s) => s.markSimActivityDone);

  const [station, setStation] = useState(1);
  const [actIdx, setActIdx] = useState(0);

  const currentMeta = ACTIVITY_META[station][actIdx];

  useEffect(() => {
    if (audioEnabled) {
      if (station === 1) {
        narrate([say("Welcome to the Simulation Lab! Here you will discover how fractions really work by playing with them yourself. Let's explore together!")]);
      } else if (station === 2) {
        narrate([say('Tap the slices to shade them. Your goal is to show the fraction on screen by shading exactly the right number of pieces!')]);
      } else if (station === 3) {
        narrate([say('Which fraction is bigger? Look at the two pizzas carefully, then tap the one you think shows more!')]);
      }
    }
    return () => stopNarration();
  }, [station, audioEnabled]);

  const nextActivity = () => {
    if (actIdx < 2) {
      setActIdx((i) => i + 1);
    } else if (station < 3) {
      setStation((s) => s + 1);
      setActIdx(0);
    } else {
      advancePhase();
    }
  };

  const prevActivity = () => {
    if (actIdx > 0) {
      setActIdx((i) => i - 1);
    } else if (station > 1) {
      setStation((s) => s - 1);
      setActIdx(2);
    }
  };

  return (
    <div className="sim-wrap select-none">
      <BgSymbols />

      <div className="sim-card glass-card fade-in-up">
        {/* Top Stations Tab Bar */}
        <div className="sim-tabs" role="tablist">
          <div className="sim-tabs-group">
            {STATIONS.map((st) => (
              <button
                key={st.id}
                role="tab"
                aria-selected={station === st.id}
                className={`sim-tab ${station === st.id ? 'active' : ''}`}
                onClick={() => {
                  setStation(st.id);
                  setActIdx(0);
                }}
              >
                <span className="tab-icon">{st.icon}</span>
                <span>{st.name}</span>
              </button>
            ))}
          </div>

          <span className="sim-lab-badge">
            Simulation Lab • Station {station} of 3
          </span>
        </div>

        {/* Station Content Area */}
        <div className="sim-station-area" role="tabpanel" key={`${station}-${actIdx}`}>
          <div className="station-wrap">
            {/* Station Header */}
            <div className="station-header">
              <div className="station-title-group">
                <div className="station-icon-badge">{currentMeta.icon}</div>
                <h3 className="station-title">{currentMeta.title}</h3>
              </div>

              <div className="station-header-right">
                <div className="step-roadmap">
                  <span className="step-badge">1. Explore</span>
                  <span className="text-slate-400 font-bold">→</span>
                  <span className="step-badge">2. Test</span>
                  <span className="text-slate-400 font-bold">→</span>
                  <span className="step-badge">3. Discover</span>
                </div>

                <div className="station-target-box">
                  <span className="station-target-label">Activity</span>
                  <span className="station-target-num">{actIdx + 1} / 3</span>
                </div>
              </div>
            </div>

            {station === 1 && (
              <Station1Cutter
                actIdx={actIdx}
                onCompleteActivity={markSimActivityDone}
                audioEnabled={audioEnabled}
              />
            )}
            {station === 2 && (
              <Station2Builder
                actIdx={actIdx}
                onCompleteActivity={markSimActivityDone}
                audioEnabled={audioEnabled}
              />
            )}
            {station === 3 && (
              <Station3Safari
                actIdx={actIdx}
                onCompleteActivity={markSimActivityDone}
                audioEnabled={audioEnabled}
              />
            )}
          </div>
        </div>

        {/* Footer Navigation Bar */}
        <div className="sim-footer">
          <button
            className="btn btn-outline btn-sm"
            onClick={prevActivity}
            disabled={station === 1 && actIdx === 0}
          >
            ← Previous Activity
          </button>

          <div className="sim-progress-dots">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                onClick={() => setActIdx(i)}
                aria-label={`Activity ${i + 1}`}
                className={`sim-dot ${actIdx === i ? 'active' : actIdx > i ? 'done' : ''}`}
              />
            ))}
          </div>

          <button className="btn btn-primary btn-sm" onClick={nextActivity}>
            <span>{station === 3 && actIdx === 2 ? 'Practice Worlds! 🎮' : 'Next Activity →'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
