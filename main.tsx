import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
// Inter — body / UI (fintech standard)
import '@fontsource/inter/300.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';

// Montserrat — headings
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import './styles/globals.css';
import { syncThemeColorMeta } from './utils/syncThemeColorMeta';

// --- S9: Global fetch timeout (15 s) -------------------------------------------
{
  const _origFetch = window.fetch.bind(window);
  const DEFAULT_TIMEOUT = 15_000;

  window.fetch = function patchedFetch(
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> {
    // If caller already set a signal, don't add a competing timeout
    if (init?.signal) return _origFetch(input, init);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT);
    return _origFetch(input, { ...init, signal: controller.signal }).finally(() =>
      clearTimeout(timer),
    );
  } as typeof window.fetch;
}

// --- S10: Silence console.log / console.debug in production --------------------
if (import.meta.env.PROD) {
  const noop = () => {};
  console.log = noop;
  console.debug = noop;
}

syncThemeColorMeta();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

