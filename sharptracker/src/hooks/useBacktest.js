import { useState, useCallback } from 'react';
import Papa from 'papaparse';
import { SIGNAL_TYPES } from '../utils/sharpDetector';

export function useBacktest() {
  const [results, setResults] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [historicalData, setHistoricalData] = useState(null);
  const [error, setError] = useState(null);

  const loadHistoricalData = useCallback(async () => {
    if (historicalData) return historicalData;

    try {
      const res = await fetch('/data/historical_signals.csv');
      const text = await res.text();
      const parsed = Papa.parse(text, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
      });

      setHistoricalData(parsed.data);
      return parsed.data;
    } catch {
      setError('Failed to load historical data');
      return [];
    }
  }, [historicalData]);

  const runBacktest = useCallback(async ({
    signalType = 'ALL',
    betSide = 'fade_public',
    betSize = 100,
    startDate = null,
    endDate = null,
    bookFilter = null,
  } = {}) => {
    setIsRunning(true);
    setError(null);

    try {
      const data = await loadHistoricalData();
      if (!data || data.length === 0) {
        setError('No historical data available');
        setIsRunning(false);
        return;
      }

      let filtered = [...data];

      if (signalType && signalType !== 'ALL') {
        filtered = filtered.filter(row => row.signal_type === signalType);
      }

      if (startDate) {
        filtered = filtered.filter(row => row.date >= startDate);
      }
      if (endDate) {
        filtered = filtered.filter(row => row.date <= endDate);
      }

      if (bookFilter) {
        filtered = filtered.filter(row => row.book === bookFilter);
      }

      let cumPnL = 0;
      let wins = 0;
      let losses = 0;
      const equityCurve = [];
      const monthlyPnL = {};
      const signalTypeStats = {};

      for (const row of filtered) {
        let won = false;

        if (betSide === 'fade_public') {
          won = row.sharp_side_won === 1 || row.sharp_side_won === true;
        } else if (betSide === 'follow_sharp') {
          won = row.sharp_side_won === 1 || row.sharp_side_won === true;
        } else {
          won = row.sharp_side_won === 1 || row.sharp_side_won === true;
        }

        const pnl = won ? betSize * 0.909 : -betSize;
        cumPnL += pnl;

        if (won) wins++;
        else losses++;

        equityCurve.push({
          date: row.date,
          pnl: Math.round(cumPnL * 100) / 100,
          game: `${row.away_team} @ ${row.home_team}`,
          signal: row.signal_type,
          won,
        });

        const month = row.date?.substring(0, 7);
        if (month) {
          monthlyPnL[month] = (monthlyPnL[month] || 0) + pnl;
        }

        const st = row.signal_type || 'UNKNOWN';
        if (!signalTypeStats[st]) {
          signalTypeStats[st] = { wins: 0, losses: 0, pnl: 0, count: 0 };
        }
        signalTypeStats[st].count++;
        signalTypeStats[st].pnl += pnl;
        if (won) signalTypeStats[st].wins++;
        else signalTypeStats[st].losses++;
      }

      const total = wins + losses;
      const winRate = total > 0 ? (wins / total) * 100 : 0;
      const totalWagered = total * betSize;
      const roi = totalWagered > 0 ? (cumPnL / totalWagered) * 100 : 0;

      const avgLine = filtered.reduce((sum, r) => sum + (r.closing_line_value || 0), 0) / (filtered.length || 1);

      const signalBreakdown = Object.entries(signalTypeStats).map(([type, stats]) => ({
        type,
        label: SIGNAL_META_LABELS[type] || type,
        wins: stats.wins,
        losses: stats.losses,
        count: stats.count,
        winRate: stats.count > 0 ? (stats.wins / stats.count) * 100 : 0,
        pnl: Math.round(stats.pnl * 100) / 100,
        roi: stats.count > 0 ? (stats.pnl / (stats.count * betSize)) * 100 : 0,
      })).sort((a, b) => b.pnl - a.pnl);

      const monthlyBreakdown = Object.entries(monthlyPnL)
        .map(([month, pnl]) => ({ month, pnl: Math.round(pnl * 100) / 100 }))
        .sort((a, b) => a.month.localeCompare(b.month));

      setResults({
        equityCurve,
        winRate: Math.round(winRate * 10) / 10,
        roi: Math.round(roi * 10) / 10,
        totalPnL: Math.round(cumPnL * 100) / 100,
        totalBets: total,
        wins,
        losses,
        avgLineValue: Math.round(avgLine * 100) / 100,
        signalBreakdown,
        monthlyBreakdown,
        bestSignal: signalBreakdown[0] || null,
        worstSignal: signalBreakdown[signalBreakdown.length - 1] || null,
      });
    } catch (err) {
      setError(err.message || 'Backtest failed');
    } finally {
      setIsRunning(false);
    }
  }, [loadHistoricalData]);

  return { results, isRunning, error, runBacktest };
}

const SIGNAL_META_LABELS = {
  [SIGNAL_TYPES.STRONG_SHARP]: 'Strong Sharp',
  [SIGNAL_TYPES.MODERATE_SHARP]: 'Moderate Sharp',
  [SIGNAL_TYPES.STEAM]: 'Steam Move',
  [SIGNAL_TYPES.RLM]: 'Reverse Line Movement',
};
