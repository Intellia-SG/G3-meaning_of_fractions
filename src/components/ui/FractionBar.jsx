import React from 'react';

/**
 * FractionBar — colour-coded fraction display.
 * Numerator = orange (--color-numerator)
 * Denominator = indigo (--color-denominator)
 */
export default function FractionBar({ numerator, denominator, highlightPart }) {
  return (
    <div
      className="fraction-container"
      aria-label={`${numerator} over ${denominator}`}
    >
      <span
        className={`fraction-number numerator${highlightPart === 'numerator' ? ' highlight' : ''}`}
      >
        {numerator}
      </span>
      <div className="fraction-divider" aria-hidden="true" />
      <span
        className={`fraction-number denominator${highlightPart === 'denominator' ? ' highlight' : ''}`}
      >
        {denominator}
      </span>
    </div>
  );
}
