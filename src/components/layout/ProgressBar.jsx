import React from 'react';
import { motion } from 'framer-motion';

export default function ProgressBar({ currentPhaseIndex, totalPhases, currentPhase, phaseLabels = {} }) {
  return (
    <div className="journey-bar" role="progressbar" aria-valuenow={currentPhaseIndex + 1} aria-valuemax={totalPhases} aria-label="Lesson progress">
      {Array.from({ length: totalPhases }).map((_, index) => {
        const isActive    = index === currentPhaseIndex;
        const isCompleted = index < currentPhaseIndex;
        const phase       = Object.values(phaseLabels)[index] ?? (index + 1);

        return (
          <React.Fragment key={index}>
            <div className={`journey-step${isActive ? ' active' : ''}${isCompleted ? ' completed' : ''}`}>
              <motion.div
                className="journey-step-dot"
                title={typeof phase === 'string' ? phase : `Step ${index + 1}`}
                animate={isActive ? { scale: [1, 1.18, 1] } : { scale: 1 }}
                transition={isActive ? { duration: 0.6, repeat: Infinity, repeatDelay: 2 } : {}}
              >
                {isCompleted ? '✓' : index + 1}
              </motion.div>
            </div>
            {index < totalPhases - 1 && (
              <div className={`journey-connector${isCompleted ? ' filled' : ''}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
