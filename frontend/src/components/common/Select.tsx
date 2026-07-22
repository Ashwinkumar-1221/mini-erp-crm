import React, { forwardRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

/**
 * Enterprise select primitive. Native <select> under the hood (for full
 * accessibility/keyboard support) styled to match the app's glassmorphism
 * inputs, with a themed chevron indicator. All native props pass through,
 * options are supplied as children exactly like a normal <select>.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helperText, className = '', id, children, onFocus, onBlur, ...rest }, ref) => {
    const [focused, setFocused] = useState(false);
    const selectId = id || rest.name;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={selectId} className="block text-xs font-medium text-gray-300 mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            className={`w-full pl-4 pr-10 py-2.5 rounded-xl glass-input text-sm appearance-none cursor-pointer transition-all duration-200 ${
              error ? 'border-rose-500/60 focus:border-rose-500 focus:shadow-[0_0_0_3px_rgba(244,63,94,0.2)]' : ''
            } ${className}`}
            {...rest}
          >
            {children}
          </select>
          <ChevronDown
            className={`absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none transition-transform duration-200 ${
              error ? 'text-rose-400' : focused ? 'text-indigo-400 rotate-180' : 'text-gray-500'
            }`}
          />
        </div>
        {error ? (
          <p className="text-xs text-rose-400 mt-1.5 font-medium">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-gray-500 mt-1.5">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Select.displayName = 'Select';
