export default function ProgressBar({ value, max = 100, variant = '', height = 6 }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div className="progress-bar" style={{ height }}>
      <div
        className={`progress-fill ${variant}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
