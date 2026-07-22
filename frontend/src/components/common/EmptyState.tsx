import React from 'react';
import { motion } from 'framer-motion';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Generic empty state for tables/lists with no data. Purely presentational —
 * pass an `action` (e.g. a <Button>) for a call-to-action if relevant.
 */
export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action, className = '' }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`flex flex-col items-center justify-center text-center py-14 px-6 ${className}`}
    >
      <div className="p-4 rounded-2xl bg-gray-800/50 border border-gray-700/60 text-gray-500 mb-4">
        {icon || <Inbox className="w-7 h-7" />}
      </div>
      <h3 className="text-sm font-semibold text-gray-200">{title}</h3>
      {description && <p className="text-xs text-gray-500 mt-1.5 max-w-sm">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
};
