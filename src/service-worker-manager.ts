/**
 * Service Worker Manager
 * Handles registration, offline detection, and sync coordination
 */

export class ServiceWorkerManager {
  private registration: ServiceWorkerRegistration | null = null;

  async register() {
    if (!('serviceWorker' in navigator)) {
      console.warn('Service Workers not supported');
      return;
    }

    try {
      this.registration = await navigator.serviceWorker.register('/service-worker.js');
      console.log('✅ Service Worker registered:', this.registration.scope);

      // Listen for updates
      this.registration.addEventListener('updatefound', () => {
        const newWorker = this.registration?.installing;
        console.log('🔄 Service Worker update found');
        
        newWorker?.addEventListener('statechange', () => {
          if (newWorker.state === 'activated') {
            console.log('✨ Service Worker updated and activated');
            // Notify user about update
            this.notifyUpdate();
          }
        });
      });

      // Listen for messages from service worker
      navigator.serviceWorker.addEventListener('message', (event) => {
        this.handleServiceWorkerMessage(event.data);
      });

      // Register for background sync if available
      if ('sync' in this.registration) {
        console.log('✅ Background Sync API available');
      }

      // Set up online/offline listeners
      this.setupNetworkListeners();

    } catch (error) {
      console.error('❌ Service Worker registration failed:', error);
    }
  }

  private setupNetworkListeners() {
    window.addEventListener('online', () => {
      console.log('🌐 Back online - syncing queued entries');
      this.showNotification('Back online! Syncing your entries...', 'success');
      this.syncNow();
    });

    window.addEventListener('offline', () => {
      console.log('📴 Offline - entries will be queued');
      this.showNotification('You\'re offline. Your entries will be saved and synced when you\'re back online.', 'warning');
    });

    // Check initial status
    if (!navigator.onLine) {
      this.showNotification('You\'re currently offline. Your entries will be saved and synced later.', 'warning');
    }
  }

  private handleServiceWorkerMessage(data: any) {
    switch (data.type) {
      case 'entry-queued':
        console.log('📦 Entry queued for sync:', data.data);
        this.showNotification('Entry saved! Will sync when online.', 'info');
        break;
      
      case 'entry-synced':
        console.log('✅ Entry synced:', data.data);
        this.showNotification('Entry synced successfully!', 'success');
        // Refresh the guestbook list
        window.dispatchEvent(new CustomEvent('guestbook-updated'));
        break;
    }
  }

  async syncNow() {
    if (!this.registration) return;

    // Try background sync first
    if ('sync' in this.registration) {
      try {
        await (this.registration as any).sync.register('sync-guestbook');
        console.log('🔄 Background sync registered');
        return;
      } catch (error) {
        console.warn('Background sync failed, using manual sync:', error);
      }
    }

    // Fall back to manual sync
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'SYNC_NOW' });
    }
  }

  private notifyUpdate() {
    this.showNotification('App updated! Refresh to get the latest version.', 'info');
  }

  private showNotification(message: string, type: 'success' | 'info' | 'warning' | 'error') {
    // Create or update notification element
    let notification = document.getElementById('sw-notification');
    
    if (!notification) {
      notification = document.createElement('div');
      notification.id = 'sw-notification';
      document.body.appendChild(notification);
    }

    const colors = {
      success: '#0f0',
      info: '#4a90e2',
      warning: '#ffb000',
      error: '#ff0000'
    };

    notification.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      padding: 1rem 1.5rem;
      background: rgba(0, 0, 0, 0.9);
      color: ${colors[type]};
      border: 2px solid ${colors[type]};
      border-radius: 8px;
      box-shadow: 0 0 20px ${colors[type]};
      z-index: 10000;
      font-family: 'Courier New', monospace;
      font-size: 0.9rem;
      max-width: 300px;
      animation: slideIn 0.3s ease-out;
    `;

    notification.textContent = message;

    // Add animation style if not exists
    if (!document.getElementById('sw-notification-styles')) {
      const style = document.createElement('style');
      style.id = 'sw-notification-styles';
      style.textContent = `
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `;
      document.head.appendChild(style);
    }

    // Auto-hide after 5 seconds
    setTimeout(() => {
      if (notification && notification.parentElement) {
        notification.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => notification?.remove(), 300);
      }
    }, 5000);
  }
}

// Create and export singleton instance
export const swManager = new ServiceWorkerManager();
