export function Badge({ children, variant = 'default' }) {
  const variants = {
    default: 'badge-default',
    terra: 'badge-terra',
    gold: 'badge-gold',
    success: 'badge-success',
    warning: 'badge-warning',
    error: 'badge-error',
    ink: 'badge-ink',
  };
  return (
    <span className={`badge ${variants[variant] || variants.default}`}>
      {children}
    </span>
  );
}