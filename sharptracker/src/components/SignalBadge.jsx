import { SIGNAL_META, SIGNAL_TYPES } from '../utils/sharpDetector';

export default function SignalBadge({ type, size = 'md', showLabel = true }) {
  const meta = SIGNAL_META[type] || SIGNAL_META[SIGNAL_TYPES.NONE];

  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5',
  };

  if (type === SIGNAL_TYPES.NONE) {
    return (
      <span className={`inline-flex items-center gap-1 rounded-full font-medium ${sizeClasses[size]}`}
        style={{ backgroundColor: meta.bgColor, color: meta.color }}>
        {meta.emoji}
        {showLabel && <span>None</span>}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold ${sizeClasses[size]} ${type === SIGNAL_TYPES.STRONG_SHARP || type === SIGNAL_TYPES.STEAM ? 'animate-pulse-signal' : ''}`}
      style={{ backgroundColor: meta.bgColor, color: meta.color, border: `1px solid ${meta.color}33` }}
    >
      {meta.emoji}
      {showLabel && <span>{meta.label}</span>}
    </span>
  );
}
