const STORAGE_PREFIX = 'sharptracker_lines_';
const SIGNAL_STORAGE_KEY = 'sharptracker_signals';

export function getStorageKey(gameId) {
  return `${STORAGE_PREFIX}${gameId}`;
}

export function loadLineHistory(gameId) {
  try {
    const data = localStorage.getItem(getStorageKey(gameId));
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveLineHistory(gameId, history) {
  try {
    localStorage.setItem(getStorageKey(gameId), JSON.stringify(history));
  } catch {
    // localStorage full or unavailable
  }
}

export function appendLineSnapshot(gameId, snapshot) {
  const history = loadLineHistory(gameId);
  const lastEntry = history[history.length - 1];

  if (lastEntry && JSON.stringify(lastEntry.odds) === JSON.stringify(snapshot.odds)) {
    return history;
  }

  history.push({
    ...snapshot,
    timestamp: snapshot.timestamp || new Date().toISOString(),
  });

  saveLineHistory(gameId, history);
  return history;
}

export function calculateMovement(history, bookmaker) {
  const bookHistory = history.filter(h => h.bookmaker === bookmaker || (h.odds && h.odds[bookmaker]));

  if (bookHistory.length < 2) return { movement: 0, direction: 'none' };

  let openSpread, currentSpread;

  if (bookHistory[0].odds) {
    openSpread = bookHistory[0].odds[bookmaker]?.spread;
    currentSpread = bookHistory[bookHistory.length - 1].odds[bookmaker]?.spread;
  } else {
    openSpread = bookHistory[0].spread;
    currentSpread = bookHistory[bookHistory.length - 1].spread;
  }

  if (openSpread == null || currentSpread == null) return { movement: 0, direction: 'none' };

  const movement = currentSpread - openSpread;
  return {
    movement,
    direction: movement > 0 ? 'up' : movement < 0 ? 'down' : 'none',
    open: openSpread,
    current: currentSpread,
  };
}

export function getConsensusSpread(odds) {
  const spreads = Object.values(odds)
    .map(o => o?.spread)
    .filter(s => s != null);

  if (spreads.length === 0) return null;
  return spreads.reduce((sum, s) => sum + s, 0) / spreads.length;
}

export function getMaxDiscrepancy(odds) {
  const spreads = Object.values(odds)
    .map(o => o?.spread)
    .filter(s => s != null);

  if (spreads.length < 2) return 0;
  return Math.max(...spreads) - Math.min(...spreads);
}

export function getOutlierBook(odds) {
  const consensus = getConsensusSpread(odds);
  if (consensus == null) return null;

  let maxDiff = 0;
  let outlier = null;

  for (const [book, data] of Object.entries(odds)) {
    if (data?.spread == null) continue;
    const diff = Math.abs(data.spread - consensus);
    if (diff > maxDiff) {
      maxDiff = diff;
      outlier = { book, spread: data.spread, diff };
    }
  }

  return outlier && outlier.diff > 0.5 ? outlier : null;
}

export function getBestLine(odds, side = 'underdog') {
  let best = null;
  let bestValue = side === 'underdog' ? -Infinity : Infinity;

  for (const [book, data] of Object.entries(odds)) {
    if (data?.spread == null) continue;
    if (side === 'underdog' && data.spread > bestValue) {
      bestValue = data.spread;
      best = { book, spread: data.spread };
    } else if (side === 'favorite' && data.spread < bestValue) {
      bestValue = data.spread;
      best = { book, spread: data.spread };
    }
  }

  return best;
}

export function flattenHistoryForCharts(history) {
  const points = [];

  for (const snapshot of history) {
    if (!snapshot.odds) continue;
    for (const [book, data] of Object.entries(snapshot.odds)) {
      if (data?.spread != null) {
        points.push({
          timestamp: new Date(snapshot.timestamp).getTime(),
          bookmaker: book,
          spread: data.spread,
          total: data.total,
        });
      }
    }
  }

  return points.sort((a, b) => a.timestamp - b.timestamp);
}

export function loadSignalHistory() {
  try {
    const data = localStorage.getItem(SIGNAL_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveSignalToHistory(signal) {
  try {
    const history = loadSignalHistory();
    history.push({
      ...signal,
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      firedAt: new Date().toISOString(),
    });

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const filtered = history.filter(s => new Date(s.firedAt) >= todayStart);

    localStorage.setItem(SIGNAL_STORAGE_KEY, JSON.stringify(filtered));
    return filtered;
  } catch {
    return [];
  }
}

export function clearOldData() {
  const todayStr = new Date().toISOString().split('T')[0];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(STORAGE_PREFIX)) {
        const data = JSON.parse(localStorage.getItem(key) || '[]');
        if (data.length > 0 && data[0].timestamp && !data[0].timestamp.startsWith(todayStr)) {
          localStorage.removeItem(key);
        }
      }
    }
  } catch {
    // ignore
  }
}
