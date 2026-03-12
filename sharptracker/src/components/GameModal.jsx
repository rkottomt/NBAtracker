import { useEffect, useState } from 'react';
import { useOddsContext } from '../context/useOddsContext';
import { getTeamAbbrev, formatGameTime, formatSpread, formatTimestamp, getBookInfo } from '../utils/formatters';
import { getConsensusSpread, getMaxDiscrepancy } from '../utils/lineMovement';
import { SIGNAL_META, SIGNAL_TYPES } from '../utils/sharpDetector';
import LineMovementChart from './LineMovementChart';
import SignalBadge from './SignalBadge';

export default function GameModal({ game, onClose }) {
  const { odds, lineHistory, signalHistory } = useOddsContext();
  const [chartType, setChartType] = useState('spread');

  const gameOdds = odds[game.id] || {};
  const history = lineHistory[game.id] || [];
  const gameSignals = (signalHistory || []).filter(s => s.gameId === game.id);
  const consensus = getConsensusSpread(gameOdds);
  const maxDisc = getMaxDiscrepancy(gameOdds);

  useEffect(() => {
    const handleKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-bg-card border border-border shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-bg-card/95 backdrop-blur border-b border-border px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-text-primary">
              {getTeamAbbrev(game.away_team)} @ {getTeamAbbrev(game.home_team)}
            </h2>
            <p className="text-sm text-text-muted">
              {game.away_team} at {game.home_team} — {formatGameTime(game.commence_time)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-bg-primary text-text-muted hover:text-text-primary transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Chart Selector */}
          <div>
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setChartType('spread')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  chartType === 'spread'
                    ? 'bg-accent text-white'
                    : 'bg-bg-primary text-text-muted hover:text-text-primary'
                }`}
              >
                Spread Movement
              </button>
              <button
                onClick={() => setChartType('total')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  chartType === 'total'
                    ? 'bg-accent text-white'
                    : 'bg-bg-primary text-text-muted hover:text-text-primary'
                }`}
              >
                Total Movement
              </button>
            </div>

            <LineMovementChart
              history={history}
              signals={gameSignals}
              type={chartType}
            />
          </div>

          {/* Signal Timeline */}
          <div>
            <h3 className="text-sm font-semibold text-text-primary mb-3 uppercase tracking-wider">Signal Timeline</h3>
            {gameSignals.length === 0 ? (
              <p className="text-sm text-text-muted py-4">No signals fired for this game.</p>
            ) : (
              <div className="space-y-2">
                {gameSignals
                  .sort((a, b) => new Date(a.firedAt || a.timestamp) - new Date(b.firedAt || b.timestamp))
                  .map((signal, idx) => {
                    const meta = SIGNAL_META[signal.type] || SIGNAL_META[SIGNAL_TYPES.NONE];
                    return (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-3 rounded-lg border"
                        style={{ borderColor: `${meta.color}22`, backgroundColor: `${meta.color}08` }}
                      >
                        <span className="text-xs font-mono text-text-muted whitespace-nowrap pt-0.5">
                          {formatTimestamp(signal.firedAt || signal.timestamp)}
                        </span>
                        <SignalBadge type={signal.type} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-text-secondary">{signal.description}</p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-text-muted">
                            {signal.bookmaker && (
                              <span style={{ color: getBookInfo(signal.bookmaker).color }}>
                                {getBookInfo(signal.bookmaker).name}
                              </span>
                            )}
                            {signal.openSpread != null && (
                              <span className="font-mono">
                                {formatSpread(signal.openSpread)} → {formatSpread(signal.currentSpread)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Book Consensus Panel */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-bg-primary rounded-lg p-4">
              <span className="text-xs text-text-muted uppercase tracking-wider">Consensus Spread</span>
              <p className="text-2xl font-mono font-bold text-text-primary mt-1">
                {consensus != null ? formatSpread(consensus) : '—'}
              </p>
            </div>
            <div className="bg-bg-primary rounded-lg p-4">
              <span className="text-xs text-text-muted uppercase tracking-wider">Max Discrepancy</span>
              <p className="text-2xl font-mono font-bold text-steam-gold mt-1">
                {maxDisc > 0 ? `${maxDisc.toFixed(1)} pts` : '—'}
              </p>
            </div>
            <div className="bg-bg-primary rounded-lg p-4">
              <span className="text-xs text-text-muted uppercase tracking-wider">Books Tracked</span>
              <p className="text-2xl font-mono font-bold text-accent mt-1">
                {Object.keys(gameOdds).length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
