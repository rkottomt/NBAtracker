import { useEffect, useCallback } from 'react';
import axios from 'axios';
import { useOddsContext } from '../context/useOddsContext';
import { generateMockPublicBetting } from '../utils/mockData';

const ACTION_NETWORK_URL = 'https://api.actionnetwork.com/web/v1/games';

export function usePublicBetting() {
  const { games, setPublicBetting, isDemo } = useOddsContext();

  const fetchPublicBetting = useCallback(async () => {
    if (!games || games.length === 0) return;

    if (isDemo) {
      setPublicBetting(generateMockPublicBetting(games));
      return;
    }

    try {
      const res = await axios.get(ACTION_NETWORK_URL, {
        params: { league: 'nba' },
        timeout: 5000,
      });

      if (res.data?.games) {
        const betting = {};
        for (const game of games) {
          const actionGame = res.data.games.find(ag => {
            const homeMatch = ag.teams?.some(t =>
              game.home_team.toLowerCase().includes(t.abbr?.toLowerCase() || t.full_name?.toLowerCase())
            );
            return homeMatch;
          });

          if (actionGame) {
            const market = actionGame.markets?.find(m => m.type === 'game');
            betting[game.id] = {
              betPct: market?.bet_public_pct?.[0] ?? 50,
              moneyPct: market?.money_public_pct?.[0] ?? 50,
              betPctAway: market?.bet_public_pct?.[1] ?? 50,
              moneyPctAway: market?.money_public_pct?.[1] ?? 50,
              totalOverPct: market?.total_bet_public_pct?.[0] ?? 50,
              totalUnderPct: market?.total_bet_public_pct?.[1] ?? 50,
            };
          }
        }

        if (Object.keys(betting).length > 0) {
          setPublicBetting(betting);
        } else {
          setPublicBetting(generateMockPublicBetting(games));
        }
      } else {
        setPublicBetting(generateMockPublicBetting(games));
      }
    } catch {
      setPublicBetting(generateMockPublicBetting(games));
    }
  }, [games, isDemo, setPublicBetting]);

  useEffect(() => {
    fetchPublicBetting();
  }, [fetchPublicBetting]);
}
