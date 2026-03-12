import { useReducer, useCallback } from 'react';
import { OddsContext } from './oddsContextValue';

const initialState = {
  games: [],
  scores: {},
  odds: {},
  lineHistory: {},
  publicBetting: {},
  signals: [],
  signalHistory: [],
  lastUpdated: null,
  isLoading: true,
  error: null,
  isDemo: false,
  apiRequestsRemaining: null,
  selectedGame: null,
  activeTab: 'games',
};

function oddsReducer(state, action) {
  switch (action.type) {
    case 'SET_GAMES':
      return { ...state, games: action.payload, isLoading: false };

    case 'SET_SCORES':
      return { ...state, scores: action.payload };

    case 'SET_ODDS':
      return { ...state, odds: action.payload };

    case 'SET_LINE_HISTORY':
      return {
        ...state,
        lineHistory: { ...state.lineHistory, ...action.payload },
      };

    case 'SET_PUBLIC_BETTING':
      return { ...state, publicBetting: action.payload };

    case 'SET_SIGNALS':
      return { ...state, signals: action.payload };

    case 'ADD_SIGNAL_HISTORY':
      return {
        ...state,
        signalHistory: [...state.signalHistory, ...action.payload],
      };

    case 'SET_SIGNAL_HISTORY':
      return { ...state, signalHistory: action.payload };

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };

    case 'SET_DEMO':
      return { ...state, isDemo: action.payload };

    case 'SET_LAST_UPDATED':
      return { ...state, lastUpdated: action.payload };

    case 'SET_API_REQUESTS':
      return { ...state, apiRequestsRemaining: action.payload };

    case 'SET_SELECTED_GAME':
      return { ...state, selectedGame: action.payload };

    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.payload };

    default:
      return state;
  }
}

export function OddsProvider({ children }) {
  const [state, dispatch] = useReducer(oddsReducer, initialState);

  const setGames = useCallback((games) => dispatch({ type: 'SET_GAMES', payload: games }), []);
  const setScores = useCallback((scores) => dispatch({ type: 'SET_SCORES', payload: scores }), []);
  const setOdds = useCallback((odds) => dispatch({ type: 'SET_ODDS', payload: odds }), []);
  const setLineHistory = useCallback((history) => dispatch({ type: 'SET_LINE_HISTORY', payload: history }), []);
  const setPublicBetting = useCallback((betting) => dispatch({ type: 'SET_PUBLIC_BETTING', payload: betting }), []);
  const setSignals = useCallback((signals) => dispatch({ type: 'SET_SIGNALS', payload: signals }), []);
  const addSignalHistory = useCallback((signals) => dispatch({ type: 'ADD_SIGNAL_HISTORY', payload: signals }), []);
  const setSignalHistory = useCallback((signals) => dispatch({ type: 'SET_SIGNAL_HISTORY', payload: signals }), []);
  const setLoading = useCallback((loading) => dispatch({ type: 'SET_LOADING', payload: loading }), []);
  const setError = useCallback((error) => dispatch({ type: 'SET_ERROR', payload: error }), []);
  const setDemo = useCallback((isDemo) => dispatch({ type: 'SET_DEMO', payload: isDemo }), []);
  const setLastUpdated = useCallback((ts) => dispatch({ type: 'SET_LAST_UPDATED', payload: ts }), []);
  const setApiRequests = useCallback((n) => dispatch({ type: 'SET_API_REQUESTS', payload: n }), []);
  const setSelectedGame = useCallback((game) => dispatch({ type: 'SET_SELECTED_GAME', payload: game }), []);
  const setActiveTab = useCallback((tab) => dispatch({ type: 'SET_ACTIVE_TAB', payload: tab }), []);

  const value = {
    ...state,
    setGames,
    setScores,
    setOdds,
    setLineHistory,
    setPublicBetting,
    setSignals,
    addSignalHistory,
    setSignalHistory,
    setLoading,
    setError,
    setDemo,
    setLastUpdated,
    setApiRequests,
    setSelectedGame,
    setActiveTab,
  };

  return <OddsContext.Provider value={value}>{children}</OddsContext.Provider>;
}
