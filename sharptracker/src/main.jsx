import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { OddsProvider } from './context/OddsContext';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <OddsProvider>
      <App />
    </OddsProvider>
  </StrictMode>
);
