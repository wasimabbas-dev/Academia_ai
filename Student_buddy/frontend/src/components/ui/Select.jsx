import React, { forwardRef, useId } from 'react';

const Select = forwardRef(function Select(
  { label, options, className = '', error, id, ...props },
  ref
) {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className={`mb-4 ${className}`}>
      {label && (
        <label htmlFor={selectId} className="field-label">
          {label}
        </label>
      )}
      <select
        {...props}
        ref={ref}
        id={selectId}
        className={`input-field ${error ? 'input-field-error' : ''}`}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${selectId}-error` : undefined}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${selectId}-error`} className="field-error-text">
          {error}
        </p>
      )}
    </div>
  );
});

export { Select };