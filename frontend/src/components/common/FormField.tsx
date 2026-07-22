import React from 'react';

interface FormFieldProps {
  label?: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Generic form-field wrapper: label + control + error/helper text, with
 * consistent enterprise spacing. Useful for custom controls that aren't the
 * Input/Select primitives (e.g. textareas, checkboxes, composed widgets)
 * while still matching their label/error styling.
 */
export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  required,
  error,
  helperText,
  children,
  className = '',
}) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label htmlFor={htmlFor} className="block text-xs font-medium text-gray-300 mb-1.5">
          {label}
          {required && <span className="text-rose-400 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-rose-400 mt-1.5 font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-gray-500 mt-1.5">{helperText}</p>
      ) : null}
    </div>
  );
};
