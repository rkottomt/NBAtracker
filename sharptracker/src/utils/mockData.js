const TEAMS = [
  { home: 'Los Angeles Lakers', away: 'Boston Celtics' },
  { home: 'Golden State Warriors', away: 'Phoenix Suns' },
  { home: 'Milwaukee Bucks', away: 'Miami Heat' },
  { home: 'Denver Nuggets', away: 'Dallas Mavericks' },
  { home: 'Philadelphia 76ers', away: 'New York Knicks' },
  { home: 'Cleveland Cavaliers', away: 'Brooklyn Nets' },
];

const BOOKS = ['draftkings', 'fanduel', 'betmgm', 'caesars', 'pointsbetus', 'betrivers', 'unibet_us'];

function randomSpread(base, variance = 1) {
  return Math.round((base + (Math.random() - 0.5) * variance * 2) * 2) / 2;
}

function randomTotal(base, variance = 1.5) {
  return Math.round((base + (Math.random() - 0.5) * variance * 2) * 2) / 2;
}

function generateGameId(home, away) {
  return `${away.replace(/\s/g, '').toLowerCase()}_${home.replace(/\s/g, '').toLowerCase()}_${new Date().toISOString().split('T')[0]}`;
}

export function generateMockGames() {
  const today = new Date();
  const games = TEAMS.slice(0, 3 + Math.floor(Math.random() * 4)).map((matchup, i) => {
    const gameTime = new Date(today);
    gameTime.setHours(19 + i, 0, 0, 0);

    const baseSpread = -(Math.floor(Math.random() * 10) + 1) + Math.random();
    const baseTotal = 215 + Math.floor(Math.random() * 20);
    const id = generateGameId(matchup.home, matchup.away);

    return {
      id,
      sport_key: 'basketball_nba',
      sport_title: 'NBA',
      commence_time: gameTime.toISOString(),
      home_team: matchup.home,
      away_team: matchup.away,
      bookmakers: BOOKS.map(book => ({
        key: book,
        title: book,
        last_update: new Date().toISOString(),
        markets: [
          {
            key: 'spreads',
            outcomes: [
              { name: matchup.home, price: -110, point: randomSpread(baseSpread) },
              { name: matchup.away, price: -110, point: -randomSpread(baseSpread) },
            ],
          },
          {
            key: 'totals',
            outcomes: [
              { name: 'Over', price: -110, point: randomTotal(baseTotal) },
              { name: 'Under', price: -110, point: randomTotal(baseTotal) },
            ],
          },
        ],
      })),
    };
  });

  return games;
}

export function generateMockPublicBetting(games) {
  const betting = {};

  for (const game of games) {
    const betPct = 40 + Math.floor(Math.random() * 30);
    const moneyPct = betPct + Math.floor((Math.random() - 0.4) * 30);

    betting[game.id] = {
      betPct: Math.min(95, Math.max(5, betPct)),
      moneyPct: Math.min(95, Math.max(5, moneyPct)),
      betPctAway: 100 - betPct,
      moneyPctAway: 100 - Math.min(95, Math.max(5, moneyPct)),
      totalOverPct: 40 + Math.floor(Math.random() * 20),
      totalUnderPct: 0,
    };

    betting[game.id].totalUnderPct = 100 - betting[game.id].totalOverPct;
  }

  return betting;
}

export function generateMockLineHistory(games) {
  const histories = {};
  const now = Date.now();
  const hourMs = 60 * 60 * 1000;

  for (const game of games) {
    const history = [];
    const intervals = 12;

    for (let i = 0; i <= intervals; i++) {
      const timestamp = new Date(now - (intervals - i) * hourMs / 2).toISOString();
      const odds = {};

      for (const bm of game.bookmakers) {
        const spreadMarket = bm.markets.find(m => m.key === 'spreads');
        const totalMarket = bm.markets.find(m => m.key === 'totals');
        const baseSpread = spreadMarket?.outcomes[0]?.point || -5;
        const baseTotal = totalMarket?.outcomes[0]?.point || 220;

        const drift = (i / intervals) * (Math.random() - 0.3) * 2;
        const totalDrift = (i / intervals) * (Math.random() - 0.5) * 3;

        odds[bm.key] = {
          spread: Math.round((baseSpread + drift) * 2) / 2,
          total: Math.round((baseTotal + totalDrift) * 2) / 2,
        };
      }

      history.push({ timestamp, odds });
    }

    histories[game.id] = history;
  }

  return histories;
}

export function generateMockScores(games) {
  return games.map(game => {
    const commenced = new Date(game.commence_time) <= new Date();
    if (!commenced) {
      return {
        id: game.id,
        sport_key: 'basketball_nba',
        home_team: game.home_team,
        away_team: game.away_team,
        commence_time: game.commence_time,
        completed: false,
        scores: null,
      };
    }

    return {
      id: game.id,
      sport_key: 'basketball_nba',
      home_team: game.home_team,
      away_team: game.away_team,
      commence_time: game.commence_time,
      completed: false,
      scores: [
        { name: game.home_team, score: String(Math.floor(Math.random() * 40) + 80) },
        { name: game.away_team, score: String(Math.floor(Math.random() * 40) + 80) },
      ],
      last_update: new Date().toISOString(),
    };
  });
}
