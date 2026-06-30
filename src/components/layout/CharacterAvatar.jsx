import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CharacterAvatar({ character, expression = 'happy', size = 120 }) {
  const imagePath = `/assets/characters/${character.toLowerCase()}.png`;

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <AnimatePresence mode="wait">
        <motion.img
          key={`${character}-${expression}`}
          src={imagePath}
          alt={`${character} looking ${expression}`}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, rotate: expression === 'thinking' ? [0, -5, 5, 0] : 0 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ 
            duration: 0.3,
            rotate: { repeat: expression === 'thinking' ? Infinity : 0, duration: 2 } 
          }}
          style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '50%', background: 'var(--bg-card)', border: '2px solid rgba(255,255,255,0.2)' }}
        />
      </AnimatePresence>
    </div>
  );
}
