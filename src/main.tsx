import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { App } from './routes/App';
import './styles/index.css';

// Remove tracking parameters while preserving the current route.
const url = new URL(window.location.href);

const trackingParams = [...url.searchParams.keys()].filter(
  (key) => key.toLowerCase().startsWith('utm_'),
);

if (trackingParams.length > 0) {
  trackingParams.forEach((key) => url.searchParams.delete(key));

  window.history.replaceState(
    window.history.state,
    '',
    `${url.pathname}${url.search}${url.hash}`,
  );
}

const Router = import.meta.env.BASE_URL === '/' ? BrowserRouter : HashRouter;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <AuthProvider>
        <App />
      </AuthProvider>
    </Router>
  </StrictMode>,
);
