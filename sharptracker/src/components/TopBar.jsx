import { useOddsContext } from '../context/useOddsContext';
import { formatTimestamp } from '../utils/formatters';

export default function TopBar({ onRefresh, signalCounts, soundEnabled, onToggleSound, onRequestNotifications, notifPermission }) {
  const { games, lastUpdated, isDemo, apiRequestsRemaining } = useOddsContext();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg-primary/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white font-bold text-sm">
              ST
            </div>
            <div>
              <h1 className="text-lg font-bold text-text-primary leading-tight">NBA Sharp Tracker</h1>
              {isDemo && (
                <span className="text-xs font-medium text-steam-gold bg-steam-gold/10 px-2 py-0.5 rounded-full">
                  Demo Data
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-5 flex-wrap justify-end">
          <div className="hidden md:flex items-center gap-4 text-xs">
            <StatPill label="Games" value={games?.length || 0} color="#3b82f6" />
            <StatPill
              label="Sharp Signals"
              value={signalCounts?.sharp || 0}
              color="#ef4444"
              pulse={signalCounts?.sharp > 0}
            />
            <StatPill
              label="Steam Moves"
              value={signalCounts?.steam || 0}
              color="#f59e0b"
              pulse={signalCounts?.steam > 0}
            />
          </div>

          {apiRequestsRemaining != null && (
            <span className="hidden lg:inline text-xs text-text-muted">
              API: <span className="font-mono text-text-secondary">{apiRequestsRemaining}</span> left
            </span>
          )}

          <div className="flex items-center gap-2">
            {lastUpdated && (
              <span className="text-xs text-text-muted hidden sm:inline">
                {formatTimestamp(lastUpdated)}
              </span>
            )}

            <button
              onClick={onToggleSound}
              className="p-1.5 rounded-md hover:bg-bg-card transition-colors text-text-muted hover:text-text-primary"
              title={soundEnabled ? 'Mute alerts' : 'Enable alert sound'}
            >
              {soundEnabled ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                  <line x1="23" y1="9" x2="17" y2="15"/>
                  <line x1="17" y1="9" x2="23" y2="15"/>
                </svg>
              )}
            </button>

            {notifPermission !== 'granted' && (
              <button
                onClick={onRequestNotifications}
                className="p-1.5 rounded-md hover:bg-bg-card transition-colors text-text-muted hover:text-text-primary"
                title="Enable browser notifications"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
              </button>
            )}

            <button
              onClick={onRefresh}
              className="px-3 py-1.5 rounded-md bg-accent/10 text-accent hover:bg-accent/20 transition-colors text-xs font-medium"
            >
              Refresh
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

function StatPill({ label, value, color, pulse }) {
  return (
    <div className={`flex items-center gap-1.5 ${pulse ? 'animate-pulse-signal' : ''}`}>
      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      <span className="text-text-muted">{label}:</span>
      <span className="font-mono font-bold" style={{ color }}>{value}</span>
    </div>
  );
}
