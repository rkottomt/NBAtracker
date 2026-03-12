/**
 * Pure functions for detecting sharp betting signals.
 * No UI dependencies — fully unit-testable.
 *
 * Input: oddsHistory array + publicBetting object
 * Output: signal object with type, description, severity
 */

export const SIGNAL_TYPES = {
  STRONG_SHARP: 'STRONG_SHARP',
  MODERATE_SHARP: 'MODERATE_SHARP',
  STEAM: 'STEAM',
  RLM: 'RLM',
  NONE: 'NONE',
};

export const SIGNAL_META = {
  [SIGNAL_TYPES.STRONG_SHARP]: {
    label: 'Strong Sharp',
    emoji: '🔴',
    color: '#ef4444',
    bgColor: 'rgba(239, 68, 68, 0.15)',
  },
  [SIGNAL_TYPES.MODERATE_SHARP]: {
    label: 'Moderate Sharp',
    emoji: '🟠',
    color: '#f97316',
    bgColor: 'rgba(249, 115, 22, 0.15)',
  },
  [SIGNAL_TYPES.STEAM]: {
    label: 'Steam Move',
    emoji: '⚡',
    color: '#f59e0b',
    bgColor: 'rgba(245, 158, 11, 0.15)',
  },
  [SIGNAL_TYPES.RLM]: {
    label: 'Reverse Line Movement',
    emoji: '🔵',
    color: '#06b6d4',
    bgColor: 'rgba(6, 182, 212, 0.15)',
  },
  [SIGNAL_TYPES.NONE]: {
    label: 'No Signal',
    emoji: '⚪',
    color: '#64748b',
    bgColor: 'rgba(100, 116, 139, 0.15)',
  },
};

/**
 * Detect strong sharp signal:
 * - Line moves 1.5+ points against public betting %
 * - AND money % diverges from bet % by 20%+
 */
export function detectStrongSharp(lineMovement, publicBetPct, publicMoneyPct) {
  if (lineMovement === 0 || publicBetPct == null || publicMoneyPct == null) {
    return null;
  }

  const publicSide = publicBetPct > 50 ? 'favorite' : 'underdog';
  const lineMovesAgainstPublic =
    (publicSide === 'favorite' && lineMovement > 0) ||
    (publicSide === 'underdog' && lineMovement < 0);

  const absMovement = Math.abs(lineMovement);
  const moneyDivergence = Math.abs(publicMoneyPct - publicBetPct);

  if (lineMovesAgainstPublic && absMovement >= 1.5 && moneyDivergence >= 20) {
    return {
      type: SIGNAL_TYPES.STRONG_SHARP,
      severity: 'high',
      movement: lineMovement,
      publicBetPct,
      publicMoneyPct,
      moneyDivergence,
      description: `Line moved ${absMovement} pts against ${Math.max(publicBetPct, 100 - publicBetPct)}% public. Money divergence: ${moneyDivergence}%`,
    };
  }
  return null;
}

/**
 * Detect moderate sharp signal:
 * - Line moves 1-1.5 points against public %
 * - OR money % diverges from bet % by 10-20%
 */
export function detectModerateSharp(lineMovement, publicBetPct, publicMoneyPct) {
  if (lineMovement === 0 || publicBetPct == null) {
    return null;
  }

  const publicSide = publicBetPct > 50 ? 'favorite' : 'underdog';
  const lineMovesAgainstPublic =
    (publicSide === 'favorite' && lineMovement > 0) ||
    (publicSide === 'underdog' && lineMovement < 0);

  const absMovement = Math.abs(lineMovement);
  const moneyDivergence = publicMoneyPct != null
    ? Math.abs(publicMoneyPct - publicBetPct)
    : 0;

  const moderateMovement = lineMovesAgainstPublic && absMovement >= 1 && absMovement < 1.5;
  const moderateDivergence = moneyDivergence >= 10 && moneyDivergence < 20;

  if (moderateMovement || (lineMovesAgainstPublic && moderateDivergence)) {
    return {
      type: SIGNAL_TYPES.MODERATE_SHARP,
      severity: 'medium',
      movement: lineMovement,
      publicBetPct,
      publicMoneyPct,
      moneyDivergence,
      description: `Line moved ${absMovement} pts against ${Math.max(publicBetPct, 100 - publicBetPct)}% public${moneyDivergence > 0 ? `. Money divergence: ${moneyDivergence}%` : ''}`,
    };
  }
  return null;
}

/**
 * Detect steam move:
 * Same line moves 0.5+ points across 3+ books within 10 minutes.
 */
export function detectSteamMove(oddsHistory, windowMinutes = 10) {
  if (!oddsHistory || oddsHistory.length < 3) return null;

  const windowMs = windowMinutes * 60 * 1000;
  const bookMovements = {};

  for (const entry of oddsHistory) {
    const { bookmaker, timestamp, spread } = entry;
    if (!bookMovements[bookmaker]) {
      bookMovements[bookmaker] = [];
    }
    bookMovements[bookmaker].push({ timestamp: new Date(timestamp).getTime(), spread });
  }

  const recentMovements = [];
  const now = Date.now();

  for (const [book, entries] of Object.entries(bookMovements)) {
    if (entries.length < 2) continue;
    const sorted = entries.sort((a, b) => a.timestamp - b.timestamp);
    for (let i = 1; i < sorted.length; i++) {
      const movement = sorted[i].spread - sorted[i - 1].spread;
      if (Math.abs(movement) >= 0.5 && now - sorted[i].timestamp <= windowMs) {
        recentMovements.push({
          book,
          movement,
          timestamp: sorted[i].timestamp,
          from: sorted[i - 1].spread,
          to: sorted[i].spread,
        });
      }
    }
  }

  if (recentMovements.length < 3) return null;

  const sameDirection = recentMovements.filter(m => m.movement > 0).length >= 3 ||
    recentMovements.filter(m => m.movement < 0).length >= 3;

  if (!sameDirection) return null;

  const direction = recentMovements.filter(m => m.movement > 0).length >= 3 ? 'up' : 'down';
  const movedBooks = recentMovements
    .filter(m => direction === 'up' ? m.movement > 0 : m.movement < 0)
    .map(m => m.book);

  return {
    type: SIGNAL_TYPES.STEAM,
    severity: 'high',
    books: [...new Set(movedBooks)],
    direction,
    movements: recentMovements,
    description: `Steam move across ${[...new Set(movedBooks)].join(', ')} — line moved ${direction} 0.5+ pts within ${windowMinutes}min`,
  };
}

/**
 * Detect reverse line movement:
 * - Public bet % > 60% on one side
 * - But line moves in opposite direction
 */
export function detectRLM(lineMovement, publicBetPct) {
  if (lineMovement === 0 || publicBetPct == null) return null;

  const strongPublicSide = publicBetPct > 60 || publicBetPct < 40;
  if (!strongPublicSide) return null;

  const publicSide = publicBetPct > 60 ? 'favorite' : 'underdog';
  const lineMovesAgainstPublic =
    (publicSide === 'favorite' && lineMovement > 0) ||
    (publicSide === 'underdog' && lineMovement < 0);

  if (lineMovesAgainstPublic) {
    return {
      type: SIGNAL_TYPES.RLM,
      severity: 'medium',
      movement: lineMovement,
      publicBetPct,
      description: `Reverse line movement: ${Math.max(publicBetPct, 100 - publicBetPct)}% public on one side, line moved ${Math.abs(lineMovement)} pts opposite`,
    };
  }
  return null;
}

/**
 * Main signal detection: runs all detectors and returns the highest-priority signal.
 */
export function detectSignals(oddsHistory, publicBetting, currentOdds) {
  const signals = [];

  if (currentOdds && publicBetting) {
    for (const book of Object.keys(currentOdds)) {
      const history = (oddsHistory || []).filter(h => h.bookmaker === book);
      if (history.length < 2) continue;

      const sorted = history.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
      const openSpread = sorted[0].spread;
      const currentSpread = sorted[sorted.length - 1].spread;
      const lineMovement = currentSpread - openSpread;

      const strong = detectStrongSharp(
        lineMovement,
        publicBetting.betPct,
        publicBetting.moneyPct
      );
      if (strong) {
        signals.push({ ...strong, bookmaker: book, openSpread, currentSpread, timestamp: new Date().toISOString() });
        continue;
      }

      const moderate = detectModerateSharp(
        lineMovement,
        publicBetting.betPct,
        publicBetting.moneyPct
      );
      if (moderate) {
        signals.push({ ...moderate, bookmaker: book, openSpread, currentSpread, timestamp: new Date().toISOString() });
        continue;
      }

      const rlm = detectRLM(lineMovement, publicBetting.betPct);
      if (rlm) {
        signals.push({ ...rlm, bookmaker: book, openSpread, currentSpread, timestamp: new Date().toISOString() });
      }
    }
  }

  const steam = detectSteamMove(oddsHistory);
  if (steam) {
    signals.push({ ...steam, timestamp: new Date().toISOString() });
  }

  return signals;
}

/**
 * Get the highest priority signal from a list.
 */
export function getTopSignal(signals) {
  if (!signals || signals.length === 0) return { type: SIGNAL_TYPES.NONE };

  const priority = {
    [SIGNAL_TYPES.STRONG_SHARP]: 4,
    [SIGNAL_TYPES.STEAM]: 3,
    [SIGNAL_TYPES.MODERATE_SHARP]: 2,
    [SIGNAL_TYPES.RLM]: 1,
    [SIGNAL_TYPES.NONE]: 0,
  };

  return signals.sort((a, b) => (priority[b.type] || 0) - (priority[a.type] || 0))[0];
}
