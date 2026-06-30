import React from 'react';
import { motion } from 'framer-motion';

/**
 * CharacterSpeech — animated speech bubble overlay.
 * Used by all phase components.
 */
export default function CharacterSpeech({ text, align = 'left' }) {
  return (
    <motion.div
      className="speech-bubble"
      style={{ alignSelf: align === 'left' ? 'flex-start' : 'flex-end' }}
      initial={{ opacity: 0, y: 10, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3 }}
      key={text}
    >
      {text}
    </motion.div>
  );
}
