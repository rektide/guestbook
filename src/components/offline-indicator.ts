import { signal } from '@preact/signals';
import { render } from 'preact';
import { html } from 'htm/preact';

const isOnline = signal(navigator.onLine);
const queueCount = signal(0);

class OfflineIndicator extends HTMLElement {
  connectedCallback() {
    // Update online status
    const updateOnlineStatus = () => {
      isOnline.value = navigator.onLine;
    };

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    // Listen for service worker messages about queue
    navigator.serviceWorker?.addEventListener('message', (event) => {
      if (event.data.type === 'queue-updated') {
        queueCount.value = event.data.count;
      }
    });

    // Check queue count on load
    this.checkQueueCount();

    const Component = () => {
      return html`
        <div style=${{ 
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '0.75rem 1rem',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.9rem',
          fontWeight: 'bold',
          fontFamily: '\'Courier New\', monospace',
          zIndex: 9999,
          backgroundColor: isOnline.value ? 'rgba(0, 255, 0, 0.1)' : 'rgba(255, 165, 0, 0.1)',
          border: `2px solid ${isOnline.value ? '#0f0' : '#ffa500'}`,
          boxShadow: `0 0 15px ${isOnline.value ? 'rgba(0, 255, 0, 0.3)' : 'rgba(255, 165, 0, 0.3)'}`,
          color: isOnline.value ? '#0f0' : '#ffa500',
          transition: 'all 0.3s ease'
        }}>
          <span style=${{ fontSize: '1.2rem' }}>
            ${isOnline.value ? '🞶' : '📴'}
          </span>
          <span>
            ${isOnline.value ? 'Online' : 'Offline'}
          </span>
          ${queueCount.value > 0 ? html`
            <span style=${{ 
              marginLeft: '0.5rem',
              padding: '0.25rem 0.5rem',
              backgroundColor: 'rgba(255, 165, 0, 0.3)',
              borderRadius: '4px',
              fontSize: '0.8rem'
            }}>
              ${queueCount.value} queued
            </span>
          ` : null}
        </div>
      `;
    };

    const update = () => {
      render(Component(), this);
    };

    isOnline.subscribe(update);
    queueCount.subscribe(update);
    update();

    // Cleanup
    this.cleanup = () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }

  disconnectedCallback() {
    if (this.cleanup) {
      this.cleanup();
    }
  }

  async checkQueueCount() {
    try {
      const db = await this.openDB();
      const tx = db.transaction('offline-queue', 'readonly');
      const store = tx.objectStore('offline-queue');
      const count = await new Promise((resolve) => {
        const countRequest = store.count();
        countRequest.onsuccess = () => resolve(countRequest.result);
        countRequest.onerror = () => resolve(0);
      });
      queueCount.value = count;
    } catch (err) {
      // Queue doesn't exist yet, that's fine
      queueCount.value = 0;
    }
  }

  openDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('guestbook-offline', 1);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('offline-queue')) {
          const store = db.createObjectStore('offline-queue', { 
            keyPath: 'id', 
            autoIncrement: true 
          });
          store.createIndex('timestamp', 'timestamp');
          store.createIndex('synced', 'synced');
        }
      };
    });
  }
}

customElements.define('offline-indicator', OfflineIndicator);
