export function ProgressBar({ percentage, variant = 'primary', className = '' }) {
  const value = Math.max(0, Math.min(100, Number(percentage) || 0));

  // Backward-compat: some existing callers passed `progress-bar-success`
  // as className (applied to the track wrapper by mistake). Detect it,
  // promote to variant='success', and strip it from the track's class list
  // so it doesn't corrupt the track styling.
  const classList = className.split(/\s+/).filter(Boolean);
  const legacySuccess = classList.includes('progress-bar-success');
  const trackClassList = classList.filter((c) => c !== 'progress-bar-success');
  const effectiveVariant = variant === 'success' || legacySuccess ? 'success' : 'primary';
  const barClass = effectiveVariant === 'success' ? 'progress-bar-success' : 'progress-bar';

  return (
    <div
      className={`progress-track ${trackClassList.join(' ')}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className={barClass} style={{ width: `${value}%` }} />
    </div>
  );
}