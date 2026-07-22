import React, { forwardRef, useState } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

/**
 * Enterprise text input primitive. Wraps the app's existing `.glass-input`
 * styling with a label/error/icon layout so forms can adopt a consistent
 * look. Behaves like a plain <input> — all native props pass through.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, className = '', id, onFocus, onBlur, ...rest }, ref) => {
    const [focused, setFocused] = useState(false);
    const inputId = id || rest.name;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-medium text-gray-300 mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <span
              className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center transition-colors pointer-events-none ${
                error ? 'text-rose-400' : focused ? 'text-indigo-400' : 'text-gray-500'
              }`}
            >
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            className={`w-full py-2.5 rounded-xl glass-input text-sm transition-all duration-200 ${
              leftIcon ? 'pl-10' : 'pl-4'
            } ${rightIcon ? 'pr-10' : 'pr-4'} ${
              error ? 'border-rose-500/60 focus:border-rose-500 focus:shadow-[0_0_0_3px_rgba(244,63,94,0.2)]' : ''
            } ${className}`}
            {...rest}
          />
          {rightIcon && (
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-gray-500">
              {rightIcon}
            </span>
          )}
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

Input.displayName = 'Input';
