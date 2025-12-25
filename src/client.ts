// Import all components to register them
import './components/visitor-counter.ts';
import './components/welcome-back.ts';
import './components/guestbook-form.ts';
import './components/guestbook-list.ts';
import './components/offline-indicator.ts';

// Import and initialize service worker
import { swManager } from './service-worker-manager.ts';

console.log('📖 Guestbook app loaded!');

// Register service worker when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    swManager.register();
  });
} else {
  swManager.register();
}
