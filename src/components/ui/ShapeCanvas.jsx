import React, { useMemo } from 'react';

/**
 * ShapeCanvas — renders SVG shapes divided into N equal parts,
 * with M parts shaded. Supports: circle, rectangle, square.
 */
export default function ShapeCanvas({
  shape = 'circle',
  denominator = 2,
  numerator = 1,
  size = 200,
}) {
  const d = Math.max(1, denominator);

  const paths = useMemo(() => {
    switch (shape) {
      case 'circle':    return circlePaths(d);
      case 'rectangle': return rectPaths(d);
      case 'square':    return squarePaths(d);
      default:          return circlePaths(d);
    }
  }, [shape, d]);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className="shape-canvas"
      role="img"
      aria-label={`${numerator} out of ${denominator} parts shaded`}
    >
      <defs>
        <filter id="sf" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Base shape */}
      {shape === 'circle'    && <circle cx="100" cy="100" r="93" fill="#13143a" />}
      {shape === 'rectangle' && <rect x="8"  y="52" width="184" height="96" fill="#13143a" rx="6" />}
      {shape === 'square'    && <rect x="28" y="28" width="144" height="144" fill="#13143a" rx="6" />}

      {/* Fraction parts */}
      {paths.map((p, i) => (
        <path
          key={i}
          d={p}
          fill={i < numerator ? '#FF7043' : 'rgba(255,255,255,0.06)'}
          stroke="#0B0C2A"
          strokeWidth="2.5"
          strokeLinejoin="round"
          filter="url(#sf)"
          className="shape-part"
        />
      ))}
    </svg>
  );
}

/* ── Path generators ──────────────────────────────────────────── */

function circlePaths(d) {
  const cx = 100, cy = 100, r = 93;
  if (d === 1) {
    return [`M ${cx},${cy - r} A ${r},${r} 0 1 1 ${cx - 0.01},${cy - r} Z`];
  }
  const slice = (2 * Math.PI) / d;
  return Array.from({ length: d }, (_, i) => {
    const a1 = i * slice - Math.PI / 2;
    const a2 = (i + 1) * slice - Math.PI / 2;
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    const large = slice > Math.PI ? 1 : 0;
    return `M ${cx},${cy} L ${x1.toFixed(2)},${y1.toFixed(2)} A ${r},${r} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;
  });
}

function rectPaths(d) {
  const x = 8, y = 52, w = 184, h = 96;
  const pw = w / d;
  return Array.from({ length: d }, (_, i) => {
    const px = x + i * pw;
    return `M ${px},${y} L ${px + pw},${y} L ${px + pw},${y + h} L ${px},${y + h} Z`;
  });
}

function squarePaths(d) {
  const x = 28, y = 28, w = 144, h = 144;
  if (d === 4) {
    const hw = w / 2, hh = h / 2;
    return [
      `M ${x},${y} L ${x+hw},${y} L ${x+hw},${y+hh} L ${x},${y+hh} Z`,
      `M ${x+hw},${y} L ${x+w},${y} L ${x+w},${y+hh} L ${x+hw},${y+hh} Z`,
      `M ${x},${y+hh} L ${x+hw},${y+hh} L ${x+hw},${y+h} L ${x},${y+h} Z`,
      `M ${x+hw},${y+hh} L ${x+w},${y+hh} L ${x+w},${y+h} L ${x+hw},${y+h} Z`,
    ];
  }
  if (d === 9) {
    const tw = w / 3, th = h / 3;
    return Array.from({ length: 9 }, (_, k) => {
      const r = Math.floor(k / 3), c = k % 3;
      return `M ${x+c*tw},${y+r*th} L ${x+(c+1)*tw},${y+r*th} L ${x+(c+1)*tw},${y+(r+1)*th} L ${x+c*tw},${y+(r+1)*th} Z`;
    });
  }
  // Horizontal strips
  const ph = h / d;
  return Array.from({ length: d }, (_, i) =>
    `M ${x},${y+i*ph} L ${x+w},${y+i*ph} L ${x+w},${y+(i+1)*ph} L ${x},${y+(i+1)*ph} Z`
  );
}
