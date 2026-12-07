export function ProgressBar({ percentage, className = '' }) {
  return (
    <div className={`progress-track ${className}`}>
      <div className="progress-bar" style={{ width: `${percentage}%` }} />
    </div>
  );
}