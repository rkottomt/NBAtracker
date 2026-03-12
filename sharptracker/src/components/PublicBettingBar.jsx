export default function PublicBettingBar({
  leftPct,
  leftLabel = '',
  rightLabel = '',
  leftColor = '#3b82f6',
  rightColor = '#64748b',
  height = 'h-5',
  showLabels = true,
}) {
  const left = Math.max(0, Math.min(100, leftPct || 50));
  const right = 100 - left;

  return (
    <div className="w-full">
      {showLabels && (
        <div className="flex justify-between text-xs mb-1">
          <span className="font-mono font-medium" style={{ color: leftColor }}>
            {leftLabel} {left}%
          </span>
          <span className="font-mono font-medium" style={{ color: rightColor }}>
            {right}% {rightLabel}
          </span>
        </div>
      )}
      <div className={`w-full ${height} rounded-full overflow-hidden flex`} style={{ backgroundColor: '#1e293b' }}>
        <div
          className="transition-all duration-500 rounded-l-full"
          style={{ width: `${left}%`, backgroundColor: leftColor }}
        />
        <div
          className="transition-all duration-500 rounded-r-full"
          style={{ width: `${right}%`, backgroundColor: rightColor }}
        />
      </div>
    </div>
  );
}
