import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface CardProps extends HTMLMotionProps<'div'> {
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  hoverable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children?: React.ReactNode;
}

const paddingClasses = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

/**
 * Generic glassmorphism card primitive with an optional header (icon /
 * title / subtitle / action). Mirrors the `.glass-panel` styling already
 * used throughout the app so it drops in seamlessly.
 */
export const Card: React.FC<CardProps> = ({
  title,
  subtitle,
  icon,
  action,
  hoverable = false,
  padding = 'md',
  className = '',
  children,
  ...rest
}) => {
  return (
    <motion.div
      whileHover={hoverable ? { y: -3, scale: 1.005 } : undefined}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className={`glass-panel rounded-2xl border border-gray-800/80 shadow-glass ${paddingClasses[padding]} ${className}`}
      {...rest}
    >
      {(title || subtitle || icon || action) && (
        <div className={`flex items-center justify-between ${padding === 'none' ? 'p-4' : 'mb-5'}`}>
          <div className="flex items-center gap-3">
            {icon && (
              <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
                {icon}
              </div>
            )}
            <div>
              {title && <h3 className="font-bold text-base text-white tracking-tight">{title}</h3>}
              {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </motion.div>
  );
};
