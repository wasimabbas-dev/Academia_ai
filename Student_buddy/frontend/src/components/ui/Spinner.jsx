export function Spinner({ className = '', size = 'w-6 h-6' }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`animate-spin rounded-full border-b-2 border-terra-500 ${size} ${className}`}
    />
  );
}