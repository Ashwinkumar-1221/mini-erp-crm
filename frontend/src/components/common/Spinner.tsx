import React from 'react';
import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
}

const sizeMap: Record<NonNullable<SpinnerProps['size']>, string> = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-9 h-9',
};

/**
 * Generic inline loading spinner. Purely presentational — used by Button's
 * loading state and anywhere a lightweight action-level loader is needed
 * (as opposed to LoadingSkeleton, which is a content placeholder loader).
 */
export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className = '', label }) => {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} role="status" aria-live="polite">
      <Loader2 className={`${sizeMap[size]} animate-spin text-current`} />
      {label && <span className="text-sm text-current">{label}</span>}
      <span className="sr-only">{label || 'Loading'}</span>
    </span>
  );
};
