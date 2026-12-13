import { startApp } from './ui/app.ts';
import { initLearnSettings } from './ui/learn/learn-settings.ts';
import { initSettings } from './ui/settings.ts';

// iOS: block page-level pinch / double-tap zoom; the map handles its own gestures.
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

async function boot() {
  await Promise.all([initSettings(), initLearnSettings()]);
  startApp(document.getElementById('app')!);
}

void boot();

// Offline support. sw.js is emitted as an ES module (tsc adds `export {}`), hence type: 'module'. Skipped on localhost so `npm run dev` always serves fresh files.
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
if ('serviceWorker' in navigator && !local) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('SW registration failed', err));
  });
}
