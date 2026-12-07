import React, { forwardRef } from 'react';

const Select = forwardRef(function Select({ label, options, className = '', error, ...props }, ref) {
  return (
    <div className={`mb-4 ${className}`}>
      {label && <label className="field-label">{label}</label>}
      <select
        ref={ref}
        className={`input-field ${error ? 'input-field-error' : ''}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="field-error-text">{error}</p>}
    </div>
  );
});

export { Select };