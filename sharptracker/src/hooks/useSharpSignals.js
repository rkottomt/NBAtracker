import { useEffect, useRef, useCallback } from 'react';
import { useOddsContext } from '../context/useOddsContext';
import { detectSignals, getTopSignal, SIGNAL_TYPES } from '../utils/sharpDetector';
import { loadSignalHistory, saveSignalToHistory, flattenHistoryForCharts } from '../utils/lineMovement';

export function useSharpSignals(onNewSignal) {
  const {
    games, odds, lineHistory, publicBetting,
    setSignals, setSignalHistory, signalHistory,
  } = useOddsContext();

  const prevSignalIds = useRef(new Set());

  const runDetection = useCallback(() => {
    if (!games?.length || !odds || !publicBetting) return;

    const allSignals = [];

    for (const game of games) {
      const gameOdds = odds[game.id];
      const gameBetting = publicBetting[game.id];
      const history = lineHistory[game.id] || [];

      if (!gameOdds) continue;

      const chartHistory = flattenHistoryForCharts(history);
      const signals = detectSignals(chartHistory, gameBetting, gameOdds);

      for (const signal of signals) {
        allSignals.push({
          ...signal,
          gameId: game.id,
          homeTeam: game.home_team,
          awayTeam: game.away_team,
          commenceTime: game.commence_time,
        });
      }
    }

    setSignals(allSignals);

    const newSignals = allSignals.filter(s => {
      const sigKey = `${s.gameId}_${s.type}_${s.bookmaker || 'steam'}`;
      if (prevSignalIds.current.has(sigKey)) return false;
      prevSignalIds.current.add(sigKey);
      return true;
    });

    if (newSignals.length > 0) {
      for (const signal of newSignals) {
        saveSignalToHistory(signal);
      }
      setSignalHistory(loadSignalHistory());

      if (onNewSignal) {
        for (const signal of newSignals) {
          onNewSignal(signal);
        }
      }
    }
  }, [games, odds, lineHistory, publicBetting, onNewSignal, setSignals, setSignalHistory]);

  useEffect(() => {
    setSignalHistory(loadSignalHistory());
  }, [setSignalHistory]);

  useEffect(() => {
    runDetection();
  }, [runDetection]);

  return {
    getGameSignals: useCallback((gameId) => {
      const history = loadSignalHistory();
      return history.filter(s => s.gameId === gameId);
    }, []),

    getTopSignalForGame: useCallback((gameId) => {
      const gameSignals = (signalHistory || []).filter(s => s.gameId === gameId);
      return getTopSignal(gameSignals);
    }, [signalHistory]),

    signalCounts: {
      total: signalHistory?.length || 0,
      sharp: (signalHistory || []).filter(s =>
        s.type === SIGNAL_TYPES.STRONG_SHARP || s.type === SIGNAL_TYPES.MODERATE_SHARP
      ).length,
      steam: (signalHistory || []).filter(s => s.type === SIGNAL_TYPES.STEAM).length,
      rlm: (signalHistory || []).filter(s => s.type === SIGNAL_TYPES.RLM).length,
    },
  };
}
