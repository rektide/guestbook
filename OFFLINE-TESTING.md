# Offline Functionality Testing Guide

## Overview

The guestbook now includes a service worker that provides:

1. **Offline support** - The site can be viewed when offline
2. **Queue-based sync** - Comments submitted while offline are queued and synced when back online
3. **Background sync** - Uses the Background Sync API when available
4. **Visual notifications** - Toast notifications show sync status

## Features Implemented

### Service Worker (`public/service-worker.js`)

- Caches static assets for offline viewing
- Intercepts POST requests to `/api/guestbook/entries`
- Queues offline submissions in IndexedDB
- Automatically syncs when connection is restored
- Uses Background Sync API when available

### Service Worker Manager (`src/service-worker-manager.ts`)

- Registers and manages the service worker
- Listens for online/offline events
- Shows toast notifications for sync status
- Triggers manual sync when needed

### Updated Form Component

- Handles 202 (Accepted) responses for queued entries
- Prevents duplicate list refreshes for queued items
- Waits for sync completion before showing new entry

## How to Test Offline Functionality

### Option 1: Chrome DevTools

1. Open Chrome DevTools (F12)
2. Go to the **Network** tab
3. Check the **Offline** checkbox
4. Try submitting a guestbook entry
5. You should see a notification: "Entry saved! Will sync when online."
6. Uncheck **Offline**
7. The entry should automatically sync and appear in the list

### Option 2: Service Worker DevTools

1. Open Chrome DevTools (F12)
2. Go to **Application** > **Service Workers**
3. Check **Offline** mode
4. Submit an entry
5. Check **Application** > **Storage** > **IndexedDB** > **guestbook-offline** > **offline-queue**
6. You should see your queued entry
7. Uncheck **Offline**
8. The entry will sync automatically

### Option 3: Programmatic Testing

```javascript
// In browser console:

// 1. Simulate going offline
Object.defineProperty(navigator, 'onLine', { value: false, writable: true });
window.dispatchEvent(new Event('offline'));

// 2. Submit a form (it will be queued)

// 3. Simulate coming back online
Object.defineProperty(navigator, 'onLine', { value: true, writable: true });
window.dispatchEvent(new Event('online'));

// 4. The service worker should sync automatically
```

## What Happens During Offline Submission

1. User submits form while offline
2. Service worker intercepts the POST request
3. Entry is stored in IndexedDB (`offline-queue` object store)
4. Service worker returns 202 (Accepted) status
5. User sees notification: "Entry saved! Will sync when online."
6. Form is cleared as normal

## What Happens When Back Online

1. Browser fires `online` event
2. Service Worker Manager shows notification: "Back online! Syncing..."
3. Service worker processes offline queue
4. Each queued entry is sent to the API
5. Successfully synced entries are removed from queue
6. Service worker sends message to client: "entry-synced"
7. Guestbook list refreshes automatically
8. User sees notification: "Entry synced successfully!"

## Technical Details

### IndexedDB Schema

```javascript
{
  database: 'guestbook-offline',
  version: 1,
  objectStores: [
    {
      name: 'offline-queue',
      keyPath: 'id',
      autoIncrement: true,
      indexes: [
        { name: 'timestamp', keyPath: 'timestamp' },
        { name: 'synced', keyPath: 'synced' }
      ]
    }
  ]
}
```

### Queue Entry Structure

```javascript
{
  id: 1,                    // Auto-incremented
  name: 'User Name',
  message: 'Message text',
  color: '#4a90e2',
  timestamp: 1234567890,     // Date.now()
  synced: false              // Updated to true after sync
}
```

### Service Worker Messages

The service worker sends these message types to clients:

- `entry-queued` - Entry was queued for later sync
- `entry-synced` - Entry was successfully synced

### Cache Strategy

- **Static assets**: Cache first, fall back to network
- **API GET requests**: Network first, fall back to cache
- **API POST requests**: Network only, queue if offline

## Browser Support

- ✅ Service Workers: All modern browsers
- ✅ IndexedDB: All modern browsers  
- ⚠️ Background Sync API: Chrome, Edge (limited support in other browsers)
- ✅ Fallback to manual sync works in all browsers

## Build and Deploy

```bash
# Build the application
npm run build

# Start the server
npm start
```

The service worker is automatically registered when the page loads.

## Future Enhancements

- [ ] Show queue count in UI
- [ ] Manual sync button
- [ ] Retry failed syncs with exponential backoff
- [ ] Conflict resolution for simultaneous edits
- [ ] Optimistic UI updates
