import { useState } from 'react';
import { useOddsContext } from '../context/useOddsContext';
import { getTeamAbbrev, getBookInfo, formatSpread, formatGameTime, formatMovement, getMovementColor } from '../utils/formatters';
import { getConsensusSpread } from '../utils/lineMovement';
import { getTopSignal, SIGNAL_TYPES } from '../utils/sharpDetector';
import SignalBadge from './SignalBadge';
import PublicBettingBar from './PublicBettingBar';
import BookComparisonTable from './BookComparisonTable';

export default function GameCard({ game, signals, onClick }) {
  const { odds, publicBetting, scores, lineHistory } = useOddsContext();
  const [showTotals, setShowTotals] = useState(false);

  const gameOdds = odds[game.id] || {};
  const gameBetting = publicBetting[game.id];
  const gameScore = scores[game.id];
  const history = lineHistory[game.id] || [];
  const topSignal = getTopSignal(signals || []);

  const books = Object.keys(gameOdds);
  const firstBook = books[0];
  const openSpread = history.length > 0 && history[0].odds
    ? history[0].odds[firstBook]?.spread
    : null;

  const consensus = getConsensusSpread(gameOdds);
  const netMovement = openSpread != null && consensus != null ? consensus - openSpread : 0;

  const isLive = gameScore?.scores && !gameScore?.completed;

  return (
    <div
      className="rounded-xl border border-border bg-bg-card hover:bg-bg-card-hover transition-all duration-200 cursor-pointer overflow-hidden"
      onClick={() => onClick?.(game)}
    >
      {/* Game Header */}
      <div className="px-4 pt-4 pb-3 border-b border-border/50">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            {isLive && (
              <span className="flex items-center gap-1 text-xs font-medium text-sharp-red">
                <span className="w-2 h-2 rounded-full bg-sharp-red animate-pulse" />
                LIVE
              </span>
            )}
            <span className="text-xs text-text-muted">{formatGameTime(game.commence_time)}</span>
          </div>
          <SignalBadge type={topSignal?.type || SIGNAL_TYPES.NONE} size="sm" />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-medium text-text-muted bg-bg-primary/50 px-1.5 py-0.5 rounded">
                {getTeamAbbrev(game.away_team)}
              </span>
              <span className="text-text-primary font-semibold text-sm truncate">{game.away_team}</span>
              {isLive && gameScore?.scores && (
                <span className="font-mono font-bold text-text-primary ml-auto">
                  {gameScore.scores.find(s => s.name === game.away_team)?.score || '—'}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-text-muted bg-bg-primary/50 px-1.5 py-0.5 rounded">
                {getTeamAbbrev(game.home_team)}
              </span>
              <span className="text-text-primary font-semibold text-sm truncate">{game.home_team}</span>
              {isLive && gameScore?.scores && (
                <span className="font-mono font-bold text-text-primary ml-auto">
                  {gameScore.scores.find(s => s.name === game.home_team)?.score || '—'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Spread Section */}
      <div className="px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-text-muted uppercase tracking-wider">Spread</span>
          <div className="flex items-center gap-2">
            {openSpread != null && (
              <span className="text-xs text-text-muted font-mono">Open: {formatSpread(openSpread)}</span>
            )}
            {netMovement !== 0 && (
              <span className="text-xs font-mono font-bold" style={{ color: getMovementColor(netMovement) }}>
                {formatMovement(netMovement)}
              </span>
            )}
          </div>
        </div>

        {/* Mini spreads per book */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {books.slice(0, 5).map(bookKey => {
            const book = getBookInfo(bookKey);
            return (
              <span
                key={bookKey}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono"
                style={{ backgroundColor: `${book.color}15`, color: book.color }}
              >
                <span className="font-medium">{book.short}</span>
                <span className="text-text-primary">{formatSpread(gameOdds[bookKey]?.spread)}</span>
              </span>
            );
          })}
        </div>

        {/* Public Betting Bars */}
        {gameBetting && (
          <div className="space-y-2">
            <PublicBettingBar
              leftPct={gameBetting.betPct}
              rightPct={gameBetting.betPctAway}
              leftLabel={getTeamAbbrev(game.home_team)}
              rightLabel={getTeamAbbrev(game.away_team)}
              leftColor="#3b82f6"
              rightColor="#64748b"
              height="h-4"
            />
            <PublicBettingBar
              leftPct={gameBetting.moneyPct}
              rightPct={gameBetting.moneyPctAway}
              leftLabel="Money"
              rightLabel=""
              leftColor="#10b981"
              rightColor="#64748b"
              height="h-3"
            />
          </div>
        )}
      </div>

      {/* Totals Section (Collapsible) */}
      <div className="border-t border-border/30">
        <button
          className="w-full px-4 py-2 flex items-center justify-between text-xs text-text-muted hover:text-text-secondary transition-colors"
          onClick={(e) => { e.stopPropagation(); setShowTotals(!showTotals); }}
        >
          <span className="uppercase tracking-wider font-medium">Totals</span>
          <span className="transform transition-transform" style={{ transform: showTotals ? 'rotate(180deg)' : 'rotate(0deg)' }}>
            ▾
          </span>
        </button>

        {showTotals && (
          <div className="px-4 pb-3 space-y-2">
            <div className="flex flex-wrap gap-1.5 mb-2">
              {books.slice(0, 5).map(bookKey => {
                const book = getBookInfo(bookKey);
                const total = gameOdds[bookKey]?.total;
                return (
                  <span
                    key={bookKey}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono"
                    style={{ backgroundColor: `${book.color}15`, color: book.color }}
                  >
                    <span className="font-medium">{book.short}</span>
                    <span className="text-text-primary">{total != null ? total.toFixed(1) : '—'}</span>
                  </span>
                );
              })}
            </div>
            {gameBetting && (
              <PublicBettingBar
                leftPct={gameBetting.totalOverPct}
                rightPct={gameBetting.totalUnderPct}
                leftLabel="Over"
                rightLabel="Under"
                leftColor="#f59e0b"
                rightColor="#8b5cf6"
                height="h-3"
              />
            )}
          </div>
        )}
      </div>

      {/* Book Comparison */}
      <div className="border-t border-border/30 px-4 py-3">
        <BookComparisonTable odds={gameOdds} />
      </div>
    </div>
  );
}
