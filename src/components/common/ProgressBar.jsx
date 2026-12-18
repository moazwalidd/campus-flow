export default function ProgressBar({ value, variant = '' }) {
  const safeValue = Math.max(0, Math.min(100, value));
  return (
    <div className="progress" role="progressbar" aria-valuenow={safeValue} aria-valuemin="0" aria-valuemax="100">
      <div className={`progress-bar ${variant}`} style={{ width: `${safeValue}%` }} />
    </div>
  );
}
