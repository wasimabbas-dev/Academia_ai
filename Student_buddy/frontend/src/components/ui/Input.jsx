import React, { forwardRef } from 'react';

const Input = forwardRef(function Input({ label, className = '', error, ...props }, ref) {
  return (
    <div className={`mb-4 ${className}`}>
      {label && <label className="field-label">{label}</label>}
      <input
        ref={ref}
        className={`input-field ${error ? 'input-field-error' : ''} ${className}`}
        {...props}
      />
      {error && <p className="field-error-text">{error}</p>}
    </div>
  );
});

export { Input };