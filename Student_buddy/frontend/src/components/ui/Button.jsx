export function Button({
  children,
  className = '',
  disabled,
  type = 'button',
  variant = 'primary',
  ...props
}) {
  const variants = {
    primary: 'btn-primary',
    terra: 'btn-terra',
    gold: 'btn-gold',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
    danger: 'btn-danger',
  };

  return (
    <button
      {...props}
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center px-4 py-2.5 rounded-xl font-medium text-body-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-ivory-100 disabled:opacity-60 disabled:pointer-events-none active:scale-[0.98] ${variants[variant] || variants.primary} ${className}`}
    >
      {children}
    </button>
  );
}