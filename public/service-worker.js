const CACHE_NAME = 'guestbook-v1';
const OFFLINE_QUEUE_NAME = 'offline-entries';

// Files to cache for offline use
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/dist/client.js',
  '/api/guestbook/entries'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('[SW] Caching static assets');
        return cache.addAll(STATIC_ASSETS.filter(url => url !== '/api/guestbook/entries'));
      })
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker...');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('[SW] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - serve from cache when offline, use network when online
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Handle POST requests to guestbook API
  if (request.method === 'POST' && url.pathname === '/api/guestbook/entries') {
    event.respondWith(handleGuestbookPost(request));
    return;
  }

  // Handle GET requests
  if (request.method === 'GET') {
    // For API calls, try network first, fall back to cache
    if (url.pathname.startsWith('/api/')) {
      event.respondWith(
        fetch(request)
          .then(response => {
            // Cache successful API responses
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then(cache => {
              cache.put(request, responseClone);
            });
            return response;
          })
          .catch(() => {
            return caches.match(request).then(cached => {
              if (cached) {
                return cached;
              }
              return new Response(JSON.stringify([]), {
                headers: { 'Content-Type': 'application/json' }
              });
            });
          })
      );
      return;
    }

    // For other resources, cache first, fall back to network
    event.respondWith(
      caches.match(request)
        .then(cached => {
          if (cached) {
            return cached;
          }
          return fetch(request).then(response => {
            // Cache the new resource
            if (response.ok) {
              const responseClone = response.clone();
              caches.open(CACHE_NAME).then(cache => {
                cache.put(request, responseClone);
              });
            }
            return response;
          });
        })
    );
  }
});

// Handle guestbook POST requests
async function handleGuestbookPost(request) {
  try {
    // Try to send the request
    const response = await fetch(request.clone());
    
    if (response.ok) {
      // If successful, process any queued entries
      processOfflineQueue();
      return response;
    } else {
      throw new Error('Network request failed');
    }
  } catch (error) {
    // If offline, queue the entry
    console.log('[SW] Offline - queueing entry for later sync');
    const data = await request.clone().json();
    await queueOfflineEntry(data);
    
    // Return a success response to the client
    return new Response(
      JSON.stringify({ 
        success: true, 
        queued: true,
        message: 'Entry queued for sync when online' 
      }),
      {
        status: 202,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// Queue an entry for later sync
async function queueOfflineEntry(data) {
  const db = await openDB();
  const tx = db.transaction('offline-queue', 'readwrite');
  const store = tx.objectStore('offline-queue');
  
  await store.add({
    ...data,
    timestamp: Date.now(),
    synced: false
  });
  
  // Get queue count
  const count = await new Promise((resolve) => {
    const countRequest = store.count();
    countRequest.onsuccess = () => resolve(countRequest.result);
    countRequest.onerror = () => resolve(0);
  });
  
  // Notify clients that an entry was queued
  notifyClients({ type: 'entry-queued', data });
  notifyClients({ type: 'queue-updated', count });
}

// Process queued entries when back online
async function processOfflineQueue() {
  const db = await openDB();
  const tx = db.transaction('offline-queue', 'readwrite');
  const store = tx.objectStore('offline-queue');
  const entries = await store.getAll();
  
  for (const entry of entries) {
    if (!entry.synced) {
      try {
        const response = await fetch('/api/guestbook/entries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: entry.name,
            message: entry.message,
            color: entry.color
          })
        });
        
        if (response.ok) {
          // Mark as synced or delete
          await store.delete(entry.id);
          notifyClients({ type: 'entry-synced', data: entry });
          console.log('[SW] Synced queued entry:', entry.id);
        }
      } catch (error) {
        console.log('[SW] Failed to sync entry:', entry.id, error);
      }
    }
  }
  
  // Notify clients of updated queue count
  const count = await new Promise((resolve) => {
    const countRequest = store.count();
    countRequest.onsuccess = () => resolve(countRequest.result);
    countRequest.onerror = () => resolve(0);
  });
  notifyClients({ type: 'queue-updated', count });
}

// Open IndexedDB
function openDB() {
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

// Notify all clients
function notifyClients(message) {
  self.clients.matchAll().then(clients => {
    clients.forEach(client => {
      client.postMessage(message);
    });
  });
}

// Listen for sync events (Background Sync API)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-guestbook') {
    console.log('[SW] Background sync triggered');
    event.waitUntil(processOfflineQueue());
  }
});

// Listen for messages from clients
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SYNC_NOW') {
    console.log('[SW] Manual sync requested');
    processOfflineQueue();
  }
});
