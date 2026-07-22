import React from 'react';
import { motion } from 'framer-motion';

export const LoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 4 }) => {
  return (
    <div className="space-y-3.5 w-full">
      {Array.from({ length: rows }).map((_, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="h-12 skeleton-shimmer rounded-xl w-full border border-gray-800/40 shadow-inner"
        />
      ))}
    </div>
  );
};
