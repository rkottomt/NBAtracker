import { getBookInfo, formatSpread, formatTimestamp } from '../utils/formatters';
import { getConsensusSpread, getOutlierBook, getBestLine } from '../utils/lineMovement';

export default function BookComparisonTable({ odds }) {
  if (!odds || Object.keys(odds).length === 0) {
    return <div className="text-text-muted text-sm">No book data available</div>;
  }

  const consensus = getConsensusSpread(odds);
  const outlier = getOutlierBook(odds);
  const bestUnderdogLine = getBestLine(odds, 'underdog');

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-text-muted text-xs uppercase tracking-wider">
            <th className="text-left py-1.5 pr-3">Book</th>
            <th className="text-right py-1.5 px-2">Spread</th>
            <th className="text-right py-1.5 px-2">Total</th>
            <th className="text-right py-1.5 pl-2">Updated</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(odds).map(([bookKey, data]) => {
            const book = getBookInfo(bookKey);
            const isOutlier = outlier?.book === bookKey;
            const isBest = bestUnderdogLine?.book === bookKey;

            let rowClass = '';
            if (isBest) rowClass = 'bg-positive/10';
            else if (isOutlier) rowClass = 'bg-steam-gold/10';

            return (
              <tr key={bookKey} className={`border-t border-border/30 ${rowClass}`}>
                <td className="py-1.5 pr-3">
                  <span
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium"
                    style={{ backgroundColor: `${book.color}22`, color: book.color }}
                  >
                    {book.short}
                  </span>
                </td>
                <td className="text-right py-1.5 px-2 font-mono font-medium text-text-primary">
                  {formatSpread(data?.spread)}
                </td>
                <td className="text-right py-1.5 px-2 font-mono text-text-secondary">
                  {data?.total != null ? data.total.toFixed(1) : '—'}
                </td>
                <td className="text-right py-1.5 pl-2 text-text-muted text-xs">
                  {data?.lastUpdate ? formatTimestamp(data.lastUpdate) : '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {consensus != null && (
        <div className="mt-2 pt-2 border-t border-border/30 flex justify-between text-xs text-text-muted">
          <span>Consensus: <span className="font-mono text-text-secondary">{formatSpread(consensus)}</span></span>
          {outlier && (
            <span className="text-steam-gold">
              Outlier: {getBookInfo(outlier.book).short} ({formatSpread(outlier.spread)})
            </span>
          )}
        </div>
      )}
    </div>
  );
}
