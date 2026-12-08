import React, { forwardRef, useId } from 'react';

const Input = forwardRef(function Input(
  { label, className = '', error, id, leftIcon, rightIcon, ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;

  const inputClass = [
    'input-field',
    error ? 'input-field-error' : '',
    leftIcon ? 'pl-10' : '',
    rightIcon ? 'pr-11' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`mb-4 ${className}`}>
      {label && (
        <label htmlFor={inputId} className="field-label">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center text-mute"
          >
            {leftIcon}
          </span>
        )}
        <input
          {...props}
          ref={ref}
          id={inputId}
          className={inputClass}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${inputId}-error` : undefined}
        />
        {rightIcon && (
          <span className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
            {rightIcon}
          </span>
        )}
      </div>
      {error && (
        <p id={`${inputId}-error`} className="field-error-text">
          {error}
        </p>
      )}
    </div>
  );
});

export { Input };