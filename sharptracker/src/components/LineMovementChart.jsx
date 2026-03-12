import { useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Area, ComposedChart, Legend,
} from 'recharts';
import { getBookInfo, formatSpread, formatTimestamp } from '../utils/formatters';
import { flattenHistoryForCharts } from '../utils/lineMovement';

const BOOK_COLORS = {
  draftkings: '#53d337',
  fanduel: '#1493ff',
  betmgm: '#c4a053',
  caesars: '#22c55e',
  pointsbetus: '#f43f5e',
  betrivers: '#0284c7',
  unibet_us: '#a855f7',
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-bg-card border border-border rounded-lg p-3 shadow-xl text-xs">
      <p className="text-text-muted mb-1.5 font-mono">{formatTimestamp(new Date(label))}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 py-0.5">
          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-text-secondary">{entry.name}:</span>
          <span className="font-mono font-medium text-text-primary">
            {entry.name === 'Public %' ? `${entry.value}%` : formatSpread(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function LineMovementChart({ history, signals, type = 'spread' }) {
  const chartData = useMemo(() => {
    if (!history || history.length === 0) return { data: [], books: [] };

    const points = flattenHistoryForCharts(history);
    const books = [...new Set(points.map(p => p.bookmaker))];
    const timeGroups = {};

    for (const p of points) {
      const key = p.timestamp;
      if (!timeGroups[key]) {
        timeGroups[key] = { timestamp: key };
      }
      timeGroups[key][p.bookmaker] = type === 'spread' ? p.spread : p.total;
    }

    const data = Object.values(timeGroups).sort((a, b) => a.timestamp - b.timestamp);
    return { data, books };
  }, [history, type]);

  const signalLines = useMemo(() => {
    if (!signals || signals.length === 0) return [];
    return signals
      .filter(s => s.firedAt || s.timestamp)
      .map(s => ({
        x: new Date(s.firedAt || s.timestamp).getTime(),
        type: s.type,
        label: s.type,
      }));
  }, [signals]);

  if (chartData.data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-text-muted text-sm">
        No line history data available
      </div>
    );
  }

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={350}>
        <ComposedChart data={chartData.data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            dataKey="timestamp"
            type="number"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(ts) => formatTimestamp(new Date(ts))}
            stroke="#64748b"
            fontSize={11}
            fontFamily="monospace"
          />
          <YAxis
            stroke="#64748b"
            fontSize={11}
            fontFamily="monospace"
            tickFormatter={(v) => type === 'spread' ? formatSpread(v) : v.toFixed(1)}
            domain={['auto', 'auto']}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
            formatter={(value) => <span className="text-text-secondary">{value}</span>}
          />

          {chartData.books.map(book => (
            <Line
              key={book}
              type="monotone"
              dataKey={book}
              name={getBookInfo(book).name}
              stroke={BOOK_COLORS[book] || '#64748b'}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0 }}
              connectNulls
            />
          ))}

          {signalLines.map((sl, i) => (
            <ReferenceLine
              key={i}
              x={sl.x}
              stroke="#ef4444"
              strokeDasharray="4 4"
              strokeWidth={1}
              label={{ value: '⚡', position: 'top', fill: '#ef4444', fontSize: 14 }}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
