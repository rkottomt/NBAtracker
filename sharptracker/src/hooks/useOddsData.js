import { useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { useOddsContext } from '../context/useOddsContext';
import { generateMockGames, generateMockScores, generateMockLineHistory } from '../utils/mockData';
import { appendLineSnapshot } from '../utils/lineMovement';

const API_KEY = import.meta.env.VITE_ODDS_API_KEY;
const BASE_URL = 'https://api.the-odds-api.com/v4/sports/basketball_nba';
const BOOKS = 'draftkings,fanduel,betmgm,caesars,pointsbetus,betrivers,unibet_us';
const REFRESH_INTERVAL = 10 * 60 * 1000;

function normalizeGames(apiGames) {
  return apiGames.map(game => ({
    ...game,
    id: game.id,
  }));
}

function extractOdds(games) {
  const odds = {};
  for (const game of games) {
    const gameOdds = {};
    for (const bm of game.bookmakers || []) {
      const spreadMarket = bm.markets?.find(m => m.key === 'spreads');
      const totalMarket = bm.markets?.find(m => m.key === 'totals');

      gameOdds[bm.key] = {
        spread: spreadMarket?.outcomes?.[0]?.point ?? null,
        spreadPrice: spreadMarket?.outcomes?.[0]?.price ?? -110,
        spreadAway: spreadMarket?.outcomes?.[1]?.point ?? null,
        total: totalMarket?.outcomes?.[0]?.point ?? null,
        totalOver: totalMarket?.outcomes?.[0]?.point ?? null,
        totalUnder: totalMarket?.outcomes?.[1]?.point ?? null,
        lastUpdate: bm.last_update,
      };
    }
    odds[game.id] = gameOdds;
  }
  return odds;
}

export function useOddsData() {
  const {
    setGames, setScores, setOdds, setLineHistory,
    setLoading, setError, setDemo, setLastUpdated, setApiRequests,
  } = useOddsContext();

  const intervalRef = useRef(null);
  const isApiKeyValid = API_KEY && API_KEY !== 'your_key_here';

  const loadMockData = useCallback(() => {
    const mockGames = generateMockGames();
    const mockOdds = extractOdds(mockGames);
    const mockHistories = generateMockLineHistory(mockGames);
    const mockScoresArr = generateMockScores(mockGames);

    const scoresMap = {};
    for (const s of mockScoresArr) {
      scoresMap[s.id] = s;
    }

    setGames(mockGames);
    setOdds(mockOdds);
    setScores(scoresMap);
    setLineHistory(mockHistories);
    setDemo(true);
    setLastUpdated(new Date().toISOString());
    setLoading(false);
  }, [setGames, setOdds, setScores, setLineHistory, setDemo, setLastUpdated, setLoading]);

  const fetchOdds = useCallback(async () => {
    if (!isApiKeyValid) {
      loadMockData();
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [oddsRes, scoresRes] = await Promise.all([
        axios.get(`${BASE_URL}/odds`, {
          params: {
            apiKey: API_KEY,
            regions: 'us',
            markets: 'spreads,totals',
            bookmakers: BOOKS,
            oddsFormat: 'american',
          },
        }),
        axios.get(`${BASE_URL}/scores`, {
          params: { apiKey: API_KEY },
        }).catch(() => ({ data: [] })),
      ]);

      const remaining = oddsRes.headers['x-requests-remaining'];
      if (remaining != null) {
        setApiRequests(parseInt(remaining, 10));
      }

      if (!oddsRes.data || oddsRes.data.length === 0) {
        loadMockData();
        return;
      }

      const normalizedGames = normalizeGames(oddsRes.data);
      const gameOdds = extractOdds(normalizedGames);

      setGames(normalizedGames);
      setOdds(gameOdds);
      setDemo(false);
      setLastUpdated(new Date().toISOString());

      const scoresMap = {};
      for (const score of scoresRes.data || []) {
        scoresMap[score.id] = score;
      }
      setScores(scoresMap);

      const historyUpdates = {};
      for (const game of normalizedGames) {
        if (gameOdds[game.id]) {
          const updated = appendLineSnapshot(game.id, { odds: gameOdds[game.id] });
          historyUpdates[game.id] = updated;
        }
      }
      setLineHistory(historyUpdates);

    } catch (err) {
      if (err.response?.status === 401) {
        setError('Invalid API key. Check your VITE_ODDS_API_KEY.');
        loadMockData();
      } else if (err.response?.status === 429) {
        setError('API quota reached — showing demo data');
        loadMockData();
      } else {
        setError(err.message || 'Failed to fetch odds');
        loadMockData();
      }
    }
  }, [isApiKeyValid, loadMockData, setLoading, setError, setGames, setOdds, setDemo, setLastUpdated, setScores, setLineHistory, setApiRequests]);

  const refresh = useCallback(() => {
    fetchOdds();
  }, [fetchOdds]);

  useEffect(() => {
    fetchOdds();
    intervalRef.current = setInterval(fetchOdds, REFRESH_INTERVAL);
    return () => clearInterval(intervalRef.current);
  }, [fetchOdds]);

  return { refresh, isDemo: !isApiKeyValid };
}
