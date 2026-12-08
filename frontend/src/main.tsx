import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

declare global {
  interface Window {
    __prooflyInstallPrompt?: any;
  }
}

// Capture beforeinstallprompt before React mounts so it is never missed
window.addEventListener('beforeinstallprompt', (e: Event) => {
  e.preventDefault();
  window.__prooflyInstallPrompt = e;
  window.dispatchEvent(new CustomEvent('proofly-install-ready'));
});

window.addEventListener('appinstalled', () => {
  window.__prooflyInstallPrompt = null;
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Register PWA Service Worker
if ('serviceWorker' in navigator && (import.meta.env.PROD || window.location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        reg.update().catch(() => {});
      })
      .catch((err) => {
        console.warn('PWA registration failed:', err);
      });
  });
}
