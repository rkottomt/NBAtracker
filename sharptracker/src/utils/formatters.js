import { format } from 'date-fns';

const ET_TIMEZONE = 'America/New_York';

const TEAM_ABBREVS = {
  'Atlanta Hawks': 'ATL',
  'Boston Celtics': 'BOS',
  'Brooklyn Nets': 'BKN',
  'Charlotte Hornets': 'CHA',
  'Chicago Bulls': 'CHI',
  'Cleveland Cavaliers': 'CLE',
  'Dallas Mavericks': 'DAL',
  'Denver Nuggets': 'DEN',
  'Detroit Pistons': 'DET',
  'Golden State Warriors': 'GSW',
  'Houston Rockets': 'HOU',
  'Indiana Pacers': 'IND',
  'Los Angeles Clippers': 'LAC',
  'Los Angeles Lakers': 'LAL',
  'Memphis Grizzlies': 'MEM',
  'Miami Heat': 'MIA',
  'Milwaukee Bucks': 'MIL',
  'Minnesota Timberwolves': 'MIN',
  'New Orleans Pelicans': 'NOP',
  'New York Knicks': 'NYK',
  'Oklahoma City Thunder': 'OKC',
  'Orlando Magic': 'ORL',
  'Philadelphia 76ers': 'PHI',
  'Phoenix Suns': 'PHX',
  'Portland Trail Blazers': 'POR',
  'Sacramento Kings': 'SAC',
  'San Antonio Spurs': 'SAS',
  'Toronto Raptors': 'TOR',
  'Utah Jazz': 'UTA',
  'Washington Wizards': 'WAS',
};

const BOOK_DISPLAY = {
  draftkings: { name: 'DraftKings', short: 'DK', color: '#53d337' },
  fanduel: { name: 'FanDuel', short: 'FD', color: '#1493ff' },
  betmgm: { name: 'BetMGM', short: 'MGM', color: '#c4a053' },
  caesars: { name: 'Caesars', short: 'CZR', color: '#1b4332' },
  pointsbet: { name: 'PointsBet', short: 'PB', color: '#f43f5e' },
  pointsbetus: { name: 'PointsBet', short: 'PB', color: '#f43f5e' },
  betrivers: { name: 'BetRivers', short: 'BR', color: '#0284c7' },
  unibet: { name: 'Unibet', short: 'UNI', color: '#16a34a' },
  unibet_us: { name: 'Unibet', short: 'UNI', color: '#16a34a' },
};

export function getTeamAbbrev(teamName) {
  return TEAM_ABBREVS[teamName] || teamName?.split(' ').pop()?.slice(0, 3).toUpperCase() || '???';
}

export function getBookInfo(bookKey) {
  return BOOK_DISPLAY[bookKey] || { name: bookKey, short: bookKey?.slice(0, 3).toUpperCase(), color: '#64748b' };
}

export function formatSpread(spread) {
  if (spread == null) return '—';
  const num = Number(spread);
  if (num > 0) return `+${num.toFixed(1)}`;
  if (num === 0) return 'PK';
  return num.toFixed(1);
}

export function formatTotal(total) {
  if (total == null) return '—';
  return `O/U ${Number(total).toFixed(1)}`;
}

export function formatGameTime(dateStr) {
  try {
    const date = new Date(dateStr);
    const et = date.toLocaleString('en-US', {
      timeZone: ET_TIMEZONE,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    return `${et} ET`;
  } catch {
    return dateStr;
  }
}

export function formatGameTimeLocal(dateStr) {
  try {
    const date = new Date(dateStr);
    return format(date, 'h:mm a');
  } catch {
    return dateStr;
  }
}

export function formatTimestamp(dateStr) {
  try {
    const date = new Date(dateStr);
    return format(date, 'h:mm a');
  } catch {
    return dateStr;
  }
}

export function formatTimestampFull(dateStr) {
  try {
    const date = new Date(dateStr);
    return format(date, 'MMM d, h:mm a');
  } catch {
    return dateStr;
  }
}

export function formatMovement(movement) {
  if (movement === 0) return '—';
  const abs = Math.abs(movement).toFixed(1);
  if (movement > 0) return `▲ ${abs} pts`;
  return `▼ ${abs} pts`;
}

export function getMovementColor(movement) {
  if (movement > 0) return '#ef4444';
  if (movement < 0) return '#10b981';
  return '#64748b';
}

export function formatAlertText(signal, game) {
  const meta = {
    STRONG_SHARP: '🔴 STRONG SHARP',
    MODERATE_SHARP: '🟠 MODERATE',
    STEAM: '⚡ STEAM',
    RLM: '🔵 RLM',
  };

  const header = meta[signal.type] || signal.type;
  const matchup = game
    ? `${getTeamAbbrev(game.away_team)} @ ${getTeamAbbrev(game.home_team)}`
    : 'Unknown';

  const book = signal.bookmaker ? getBookInfo(signal.bookmaker).short : '';
  const line = signal.openSpread != null
    ? `${formatSpread(signal.openSpread)} → ${formatSpread(signal.currentSpread)}`
    : '';

  const time = signal.timestamp ? formatTimestamp(signal.timestamp) : '';
  const publicStr = signal.publicBetPct ? `${signal.publicBetPct}% public` : '';

  return `${header} — ${matchup} ${line}${book ? ` (${book})` : ''} ${time ? `at ${time}` : ''} | ${publicStr}`.trim();
}
