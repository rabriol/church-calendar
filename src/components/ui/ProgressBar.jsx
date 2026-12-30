// Shared, accessible NCC progress meter. The value is a percentage (0–100).
export default function ProgressBar({ label, percent, className = '', track = 'bg-give-tint' }) {
  const value = Math.min(100, Math.max(0, Number.isFinite(percent) ? percent : 0));
  return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} className={`h-3 rounded-full ${track} overflow-hidden ${className}`}>
    <div className="h-full rounded-full bg-give transition-[width] duration-500" style={{ width: `${value}%` }} />
  </div>;
}
