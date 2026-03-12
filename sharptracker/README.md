# SharpTracker — NBA Sharp Money Dashboard

A real-time NBA line movement and sharp money signal dashboard built with React + Vite. Track line movements across major sportsbooks, detect sharp betting signals, and backtest signal profitability.

## Features

- **Live Odds Tracking** — Monitor spreads and totals from DraftKings, FanDuel, BetMGM, Caesars, PointsBet, BetRivers, and Unibet
- **Sharp Signal Detection** — Automatically detects Strong Sharp, Moderate Sharp, Steam Moves, and Reverse Line Movement
- **Line Movement Charts** — Interactive charts showing spread/total movement over time per sportsbook
- **Public Betting Data** — View public bet percentages and money percentages for each game
- **Signal Feed** — Real-time feed of all sharp signals with filtering and copy-to-clipboard
- **Backtester** — Test historical signal profitability with customizable parameters
- **Browser Notifications** — Get notified when strong sharp or steam signals fire
- **Dark Theme** — Purpose-built dark UI for long monitoring sessions

## Quick Start

### 1. Install dependencies

```bash
cd sharptracker
npm install
```

### 2. Get an API key

Sign up for a free API key at [The Odds API](https://the-odds-api.com). The free tier provides 500 requests/month.

### 3. Configure environment

Create a `.env` file in the project root (or copy from `.env.example`):

```
VITE_ODDS_API_KEY=your_api_key_here
```

### 4. Start the dev server

```bash
npm run dev
```

The app will start at `http://localhost:5173`. Without an API key, it runs in demo mode with mock data.

## API Key and Rate Limits

The free tier of The Odds API provides **500 requests/month**. At the default 10-minute refresh interval:

| Games monitored | Requests/hour | Daily requests | Monthly estimate |
|:---|:---|:---|:---|
| 1-2 games | 6 | ~72 | ~2,160 (over limit) |
| Selective use | 6 | ~30 | ~450 (under limit) |

**Recommendations:**
- Use the manual refresh button instead of relying on auto-refresh
- The app shows remaining API requests in the top bar
- When quota is exhausted, the app automatically falls back to demo data

## Deploy to Vercel

1. Push your code to a GitHub repository
2. Import the project at [vercel.com/new](https://vercel.com/new)
3. Add `VITE_ODDS_API_KEY` to the Environment Variables in Vercel project settings
4. Deploy — Vercel will auto-detect the Vite framework

The included `vercel.json` handles SPA routing.

## Tech Stack

- **React 19** + **Vite** — Fast development and builds
- **Tailwind CSS v4** — Utility-first styling
- **Recharts** — Interactive charts for line movement and backtesting
- **Axios** — API requests to The Odds API
- **date-fns** — Time formatting and manipulation
- **PapaParse** — CSV parsing for historical backtest data

## Project Structure

```
src/
  components/        # UI components
  hooks/             # Custom React hooks (data fetching, signal detection)
  utils/             # Pure utility functions (sharp detection, formatters)
  context/           # React context for global state
public/
  data/              # Historical signal CSV for backtesting
```

## Signal Detection

The sharp detection algorithm (`src/utils/sharpDetector.js`) is implemented as pure functions with no UI dependencies:

- **Strong Sharp** — Line moves 1.5+ points against public AND money diverges 20%+ from bet %
- **Moderate Sharp** — Line moves 1-1.5 points against public OR money diverges 10-20%
- **Steam Move** — Same line moves 0.5+ points across 3+ books within 10 minutes
- **Reverse Line Movement** — Public bet % > 60% but line moves opposite direction

## License

MIT
