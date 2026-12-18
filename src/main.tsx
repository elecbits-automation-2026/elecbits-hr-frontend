import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';

import { watchSystemTheme } from '@utils/theme';

import './index.css';
import './scrollbars.css';

/*
 * The client entry — mount only. Everything that composes the app (router,
 * providers, route table) lives in App.tsx; the global stylesheet is pulled in
 * here because this is the one module guaranteed to be evaluated first.
 */
const container = document.getElementById('root');

if (!container) {
  throw new Error('Root element #root is missing from index.html');
}

// 'System' theme follows the OS live (index.html set the first paint).
watchSystemTheme();

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Installable on phones (public/sw.js caches nothing). Production builds only,
// so the dev server's hot reload is never behind a service worker.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}
