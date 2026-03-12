import { useState, useMemo } from 'react';
import { useOddsContext } from '../context/useOddsContext';
import { SIGNAL_TYPES, SIGNAL_META } from '../utils/sharpDetector';
import { getTeamAbbrev, getBookInfo, formatSpread, formatTimestamp } from '../utils/formatters';
import SignalBadge from './SignalBadge';

const SIGNAL_FILTERS = [
  { value: 'ALL', label: 'All Signals' },
  { value: SIGNAL_TYPES.STRONG_SHARP, label: 'Strong Sharp' },
  { value: SIGNAL_TYPES.MODERATE_SHARP, label: 'Moderate' },
  { value: SIGNAL_TYPES.STEAM, label: 'Steam Moves' },
  { value: SIGNAL_TYPES.RLM, label: 'RLM' },
];

const BOOK_OPTIONS = [
  'draftkings', 'fanduel', 'betmgm', 'caesars', 'pointsbetus', 'betrivers', 'unibet_us',
];

export default function SignalFeed() {
  const { signalHistory } = useOddsContext();
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [bookFilter, setBookFilter] = useState('ALL');
  const [copiedId, setCopiedId] = useState(null);

  const filtered = useMemo(() => {
    let signals = [...(signalHistory || [])];

    if (typeFilter !== 'ALL') {
      signals = signals.filter(s => s.type === typeFilter);
    }

    if (bookFilter !== 'ALL') {
      signals = signals.filter(s => s.bookmaker === bookFilter || s.books?.includes(bookFilter));
    }

    return signals.sort((a, b) => new Date(b.firedAt || b.timestamp) - new Date(a.firedAt || a.timestamp));
  }, [signalHistory, typeFilter, bookFilter]);

  const copyAlert = (signal) => {
    const meta = SIGNAL_META[signal.type];
    const matchup = `${getTeamAbbrev(signal.awayTeam)} @ ${getTeamAbbrev(signal.homeTeam)}`;
    const lineStr = signal.openSpread != null
      ? `${formatSpread(signal.openSpread)} → ${formatSpread(signal.currentSpread)}`
      : '';
    const book = signal.bookmaker ? getBookInfo(signal.bookmaker).short : signal.books?.map(b => getBookInfo(b).short).join('/') || '';
    const time = formatTimestamp(signal.firedAt || signal.timestamp);
    const publicStr = signal.publicBetPct ? `${signal.publicBetPct}% public` : '';

    const text = `${meta.emoji} ${meta.label} — ${matchup} ${lineStr} ${book ? `(${book})` : ''} ${time} ET | ${publicStr}`.trim();

    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(signal.id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex gap-1 bg-bg-card rounded-lg p-1">
          {SIGNAL_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setTypeFilter(f.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                typeFilter === f.value
                  ? 'bg-accent text-white'
                  : 'text-text-muted hover:text-text-primary hover:bg-bg-primary/50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <select
          value={bookFilter}
          onChange={(e) => setBookFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-bg-card border border-border text-text-primary text-xs"
        >
          <option value="ALL">All Books</option>
          {BOOK_OPTIONS.map(b => (
            <option key={b} value={b}>{getBookInfo(b).name}</option>
          ))}
        </select>
      </div>

      {/* Signal List */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-3">📡</div>
          <h3 className="text-lg font-semibold text-text-primary mb-1">No Signals Yet</h3>
          <p className="text-text-muted text-sm">Sharp signals will appear here as they fire throughout the day.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((signal, idx) => (
            <SignalFeedItem
              key={signal.id || idx}
              signal={signal}
              onCopy={() => copyAlert(signal)}
              isCopied={copiedId === signal.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SignalFeedItem({ signal, onCopy, isCopied }) {
  const meta = SIGNAL_META[signal.type] || SIGNAL_META[SIGNAL_TYPES.NONE];
  const matchup = signal.homeTeam && signal.awayTeam
    ? `${getTeamAbbrev(signal.awayTeam)} @ ${getTeamAbbrev(signal.homeTeam)}`
    : 'Unknown';

  return (
    <div
      className="rounded-lg border p-4 transition-colors hover:bg-bg-card-hover"
      style={{ backgroundColor: '#111c2d', borderColor: `${meta.color}22` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <SignalBadge type={signal.type} size="sm" />
            <span className="font-semibold text-sm text-text-primary">{matchup}</span>
            {signal.bookmaker && (
              <span
                className="text-xs px-1.5 py-0.5 rounded font-medium"
                style={{
                  backgroundColor: `${getBookInfo(signal.bookmaker).color}22`,
                  color: getBookInfo(signal.bookmaker).color,
                }}
              >
                {getBookInfo(signal.bookmaker).short}
              </span>
            )}
            {signal.books && signal.books.map(b => (
              <span
                key={b}
                className="text-xs px-1.5 py-0.5 rounded font-medium"
                style={{
                  backgroundColor: `${getBookInfo(b).color}22`,
                  color: getBookInfo(b).color,
                }}
              >
                {getBookInfo(b).short}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-text-secondary">
            {signal.openSpread != null && (
              <span className="font-mono">
                {formatSpread(signal.openSpread)} → {formatSpread(signal.currentSpread)}
              </span>
            )}
            {signal.publicBetPct != null && (
              <span>{signal.publicBetPct}% public</span>
            )}
          </div>

          <p className="text-xs text-text-muted mt-1.5">{signal.description}</p>
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <span className="text-xs text-text-muted font-mono">
            {formatTimestamp(signal.firedAt || signal.timestamp)}
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); onCopy(); }}
            className="text-xs px-2 py-1 rounded bg-bg-primary hover:bg-accent/10 text-text-muted hover:text-accent transition-colors"
          >
            {isCopied ? '✓ Copied' : 'Copy Alert'}
          </button>
        </div>
      </div>
    </div>
  );
}
