import { useContext } from 'react';
import { OddsContext } from './oddsContextValue';

export function useOddsContext() {
  const context = useContext(OddsContext);
  if (!context) {
    throw new Error('useOddsContext must be used within an OddsProvider');
  }
  return context;
}
