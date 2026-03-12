import { useCallback } from 'react';
import { useOddsContext } from './context/useOddsContext';
import { useOddsData } from './hooks/useOddsData';
import { usePublicBetting } from './hooks/usePublicBetting';
import { useSharpSignals } from './hooks/useSharpSignals';
import { useAlerts } from './hooks/useAlerts';
import TopBar from './components/TopBar';
import GameCard from './components/GameCard';
import SignalFeed from './components/SignalFeed';
import BacktestEngine from './components/BacktestEngine';
import GameModal from './components/GameModal';
import AlertToast from './components/AlertToast';

const TABS = [
  { id: 'games', label: "Today's Games", icon: '🏀' },
  { id: 'signals', label: 'Signal Feed', icon: '📡' },
  { id: 'backtest', label: 'Backtester', icon: '📊' },
];

function AppContent() {
  const { games, isLoading, isDemo, activeTab, setActiveTab, selectedGame, setSelectedGame, signals } = useOddsContext();
  const {
    toasts, soundEnabled, setSoundEnabled,
    notifPermission, requestNotificationPermission,
    handleNewSignal, dismissToast,
  } = useAlerts();

  const { refresh } = useOddsData();
  usePublicBetting();
  const { signalCounts } = useSharpSignals(handleNewSignal);

  const handleGameClick = useCallback((game) => {
    setSelectedGame(game);
  }, [setSelectedGame]);

  return (
    <div className="min-h-screen bg-bg-primary">
      <TopBar
        onRefresh={refresh}
        signalCounts={signalCounts}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        onRequestNotifications={requestNotificationPermission}
        notifPermission={notifPermission}
      />

      {isDemo && (
        <div className="bg-steam-gold/10 border-b border-steam-gold/20 px-4 py-2 text-center">
          <span className="text-sm text-steam-gold font-medium">
            ⚠ Demo data — add your API key to .env for live odds.
            Get a free key at{' '}
            <a href="https://the-odds-api.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-steam-gold/80">
              the-odds-api.com
            </a>
          </span>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex gap-1 -mb-px">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === tab.id
                    ? 'border-accent text-accent'
                    : 'border-transparent text-text-muted hover:text-text-primary hover:border-border'
                }`}
              >
                <span className="mr-1.5">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'games' && (
          <GamesView
            games={games}
            signals={signals}
            isLoading={isLoading}
            onGameClick={handleGameClick}
          />
        )}

        {activeTab === 'signals' && <SignalFeed />}
        {activeTab === 'backtest' && <BacktestEngine />}
      </main>

      {/* Game Modal */}
      {selectedGame && (
        <GameModal
          game={selectedGame}
          onClose={() => setSelectedGame(null)}
        />
      )}

      {/* Toast Notifications */}
      <AlertToast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

function GamesView({ games, signals, isLoading, onGameClick }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (!games || games.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-5xl mb-4">🏀</div>
        <h2 className="text-xl font-bold text-text-primary mb-2">No Games Today</h2>
        <p className="text-text-muted text-sm max-w-md mx-auto">
          There are no NBA games scheduled for today. Check back tomorrow or
          explore the backtester to analyze historical signals.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {games.map(game => {
        const gameSignals = (signals || []).filter(s => s.gameId === game.id);
        return (
          <GameCard
            key={game.id}
            game={game}
            signals={gameSignals}
            onClick={onGameClick}
          />
        );
      })}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-border bg-bg-card overflow-hidden">
      <div className="p-4 space-y-3">
        <div className="flex justify-between">
          <div className="skeleton h-4 w-24 rounded" />
          <div className="skeleton h-5 w-20 rounded-full" />
        </div>
        <div className="space-y-2">
          <div className="skeleton h-5 w-48 rounded" />
          <div className="skeleton h-5 w-44 rounded" />
        </div>
        <div className="skeleton h-3 w-full rounded-full" />
        <div className="skeleton h-3 w-full rounded-full" />
        <div className="space-y-1 pt-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-4 w-full rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return <AppContent />;
}
