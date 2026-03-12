import { useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, Legend,
} from 'recharts';
import { useBacktest } from '../hooks/useBacktest';
import { SIGNAL_TYPES } from '../utils/sharpDetector';

const SIGNAL_OPTIONS = [
  { value: 'ALL', label: 'All Signals' },
  { value: SIGNAL_TYPES.STRONG_SHARP, label: 'Strong Sharp' },
  { value: SIGNAL_TYPES.MODERATE_SHARP, label: 'Moderate Sharp' },
  { value: SIGNAL_TYPES.STEAM, label: 'Steam Moves' },
  { value: SIGNAL_TYPES.RLM, label: 'Reverse Line Movement' },
];

const BET_SIDE_OPTIONS = [
  { value: 'fade_public', label: 'Fade Public (Follow Sharp)' },
  { value: 'follow_sharp', label: 'Follow Sharp Money' },
  { value: 'both', label: 'Both Sides' },
];

const BOOK_OPTIONS = [
  { value: '', label: 'All Books' },
  { value: 'draftkings', label: 'DraftKings' },
  { value: 'fanduel', label: 'FanDuel' },
  { value: 'betmgm', label: 'BetMGM' },
  { value: 'caesars', label: 'Caesars' },
  { value: 'pointsbetus', label: 'PointsBet' },
  { value: 'betrivers', label: 'BetRivers' },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-card border border-border rounded-lg p-3 shadow-xl text-xs">
      <p className="text-text-muted mb-1">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 py-0.5">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-text-secondary">{entry.name}:</span>
          <span className="font-mono font-medium text-text-primary">
            {typeof entry.value === 'number' ? `$${entry.value.toFixed(0)}` : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function BacktestEngine() {
  const { results, isRunning, error, runBacktest } = useBacktest();

  const [signalType, setSignalType] = useState('ALL');
  const [betSide, setBetSide] = useState('fade_public');
  const [betSize, setBetSize] = useState(100);
  const [startDate, setStartDate] = useState('2023-10-01');
  const [endDate, setEndDate] = useState('2024-04-30');
  const [bookFilter, setBookFilter] = useState('');

  const handleRun = () => {
    runBacktest({
      signalType,
      betSide,
      betSize: Number(betSize),
      startDate,
      endDate,
      bookFilter: bookFilter || null,
    });
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Controls */}
      <div className="bg-bg-card rounded-xl border border-border p-6 mb-6">
        <h3 className="text-sm font-semibold text-text-primary mb-4 uppercase tracking-wider">Backtest Parameters</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-text-muted mb-1.5">Signal Type</label>
            <select
              value={signalType}
              onChange={(e) => setSignalType(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-bg-primary border border-border text-text-primary text-sm"
            >
              {SIGNAL_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-text-muted mb-1.5">Bet Side</label>
            <select
              value={betSide}
              onChange={(e) => setBetSide(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-bg-primary border border-border text-text-primary text-sm"
            >
              {BET_SIDE_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-text-muted mb-1.5">Flat Bet Size ($)</label>
            <input
              type="number"
              value={betSize}
              onChange={(e) => setBetSize(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-bg-primary border border-border text-text-primary text-sm font-mono"
              min="1"
            />
          </div>

          <div>
            <label className="block text-xs text-text-muted mb-1.5">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-bg-primary border border-border text-text-primary text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-text-muted mb-1.5">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-bg-primary border border-border text-text-primary text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-text-muted mb-1.5">Book Filter</label>
            <select
              value={bookFilter}
              onChange={(e) => setBookFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-bg-primary border border-border text-text-primary text-sm"
            >
              {BOOK_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleRun}
          disabled={isRunning}
          className="mt-4 px-6 py-2.5 rounded-lg bg-accent text-white font-medium text-sm hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isRunning ? 'Running Backtest…' : 'Run Backtest'}
        </button>

        {error && (
          <p className="mt-3 text-sm text-sharp-red">{error}</p>
        )}
      </div>

      {/* Results */}
      {results && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KpiCard label="Total P&L" value={`$${results.totalPnL.toFixed(0)}`} color={results.totalPnL >= 0 ? '#10b981' : '#ef4444'} />
            <KpiCard label="Win Rate" value={`${results.winRate}%`} color={results.winRate >= 52 ? '#10b981' : '#f59e0b'} />
            <KpiCard label="ROI" value={`${results.roi}%`} color={results.roi >= 0 ? '#10b981' : '#ef4444'} />
            <KpiCard label="Total Bets" value={results.totalBets} color="#3b82f6" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KpiCard label="Wins" value={results.wins} color="#10b981" />
            <KpiCard label="Losses" value={results.losses} color="#ef4444" />
            <KpiCard label="Avg CLV" value={`${results.avgLineValue >= 0 ? '+' : ''}${results.avgLineValue}`} color="#3b82f6" />
            <KpiCard
              label="Best Signal"
              value={results.bestSignal?.label || '—'}
              color="#f59e0b"
              small
            />
          </div>

          {/* Equity Curve */}
          <div className="bg-bg-card rounded-xl border border-border p-6">
            <h4 className="text-sm font-semibold text-text-primary mb-4 uppercase tracking-wider">Equity Curve</h4>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={results.equityCurve}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="date"
                  stroke="#64748b"
                  fontSize={10}
                  fontFamily="monospace"
                  tickFormatter={(d) => d?.substring(5, 10)}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  fontFamily="monospace"
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="pnl"
                  name="Cumulative P&L"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Signal Type Breakdown */}
          {results.signalBreakdown?.length > 0 && (
            <div className="bg-bg-card rounded-xl border border-border p-6">
              <h4 className="text-sm font-semibold text-text-primary mb-4 uppercase tracking-wider">Win Rate by Signal Type</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={results.signalBreakdown} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis type="number" domain={[0, 100]} stroke="#64748b" fontSize={11} tickFormatter={(v) => `${v}%`} />
                  <YAxis type="category" dataKey="label" stroke="#64748b" fontSize={11} width={120} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="winRate" name="Win Rate" radius={[0, 4, 4, 0]}>
                    {results.signalBreakdown.map((entry, i) => (
                      <Cell key={i} fill={entry.winRate >= 52 ? '#10b981' : entry.winRate >= 48 ? '#f59e0b' : '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Monthly P&L */}
          {results.monthlyBreakdown?.length > 0 && (
            <div className="bg-bg-card rounded-xl border border-border p-6">
              <h4 className="text-sm font-semibold text-text-primary mb-4 uppercase tracking-wider">Monthly P&L</h4>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={results.monthlyBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={10} fontFamily="monospace" />
                  <YAxis stroke="#64748b" fontSize={11} fontFamily="monospace" tickFormatter={(v) => `$${v}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="pnl" name="P&L" radius={[4, 4, 0, 0]}>
                    {results.monthlyBreakdown.map((entry, i) => (
                      <Cell key={i} fill={entry.pnl >= 0 ? '#10b981' : '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Performance Table */}
          {results.signalBreakdown?.length > 0 && (
            <div className="bg-bg-card rounded-xl border border-border p-6 overflow-x-auto">
              <h4 className="text-sm font-semibold text-text-primary mb-4 uppercase tracking-wider">Signal Performance Table</h4>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-text-muted text-xs uppercase tracking-wider">
                    <th className="text-left py-2">Signal Type</th>
                    <th className="text-right py-2">Bets</th>
                    <th className="text-right py-2">W-L</th>
                    <th className="text-right py-2">Win Rate</th>
                    <th className="text-right py-2">P&L</th>
                    <th className="text-right py-2">ROI</th>
                  </tr>
                </thead>
                <tbody>
                  {results.signalBreakdown.map((row, i) => (
                    <tr key={i} className="border-t border-border/30">
                      <td className="py-2.5 text-text-primary font-medium">{row.label}</td>
                      <td className="py-2.5 text-right font-mono text-text-secondary">{row.count}</td>
                      <td className="py-2.5 text-right font-mono text-text-secondary">{row.wins}-{row.losses}</td>
                      <td className="py-2.5 text-right font-mono" style={{ color: row.winRate >= 52 ? '#10b981' : row.winRate >= 48 ? '#f59e0b' : '#ef4444' }}>
                        {row.winRate.toFixed(1)}%
                      </td>
                      <td className="py-2.5 text-right font-mono font-medium" style={{ color: row.pnl >= 0 ? '#10b981' : '#ef4444' }}>
                        ${row.pnl.toFixed(0)}
                      </td>
                      <td className="py-2.5 text-right font-mono" style={{ color: row.roi >= 0 ? '#10b981' : '#ef4444' }}>
                        {row.roi.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!results && !isRunning && (
        <div className="text-center py-16">
          <div className="text-4xl mb-3">📊</div>
          <h3 className="text-lg font-semibold text-text-primary mb-1">Backtest Sharp Signals</h3>
          <p className="text-text-muted text-sm max-w-md mx-auto">
            Test how profitable following each signal type would have been using historical data from the 2023–24 NBA season.
          </p>
        </div>
      )}
    </div>
  );
}

function KpiCard({ label, value, color, small }) {
  return (
    <div className="bg-bg-card rounded-lg border border-border p-4">
      <span className="text-xs text-text-muted uppercase tracking-wider">{label}</span>
      <p
        className={`font-mono font-bold mt-1 ${small ? 'text-sm' : 'text-xl'}`}
        style={{ color }}
      >
        {value}
      </p>
    </div>
  );
}
