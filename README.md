# 📖 Guestbook Application

A modern, offline-capable guestbook application built with Preact, Hono, and Service Workers.

## ✨ Features

### Core Functionality
- **Visitor Counter**: Tracks total site visits
- **Welcome Back**: Recognizes returning visitors with visit count
- **Guestbook Entries**: Users can sign with custom colors
- **Offline Support**: Full offline functionality with automatic sync

### Offline Capabilities
- 🌐 **Service Worker**: Caches assets for offline access
- 💾 **Queue-based Sync**: Comments submitted offline are queued in IndexedDB
- 🔄 **Background Sync**: Automatically syncs when connection is restored
- 📊 **Queue Indicator**: Visual display of queued entries count
- 🔔 **Notifications**: Toast notifications for sync status
- 📶 **Online/Offline Status**: Real-time connection status indicator

### Technical Features
- **TypeScript**: Type-safe development
- **Web Components**: Custom elements for modularity
- **Signals**: Reactive state management with @preact/signals
- **SRI (Subresource Integrity)**: Secure resource loading
- **SQLite**: Lightweight database for server-side storage

## 🚀 Quick Start

### Prerequisites
- Node.js v24+ (uses zsh environment)
- npm

### Installation

```bash
cd /home/exedev/projects/guestbook
npm install
```

### Development

```bash
# Build the application
npm run build

# Start the server
npm start

# Or use dev mode with auto-reload
npm run dev
```

The application will be available at:
- Local: http://localhost:8000
- Public: https://nan-falcon.exe.xyz:8000/

## 📦 Project Structure

```
guestbook/
├── public/
│   ├── index.html              # Main HTML page
│   └── service-worker.js        # Service worker for offline support
├── src/
│   ├── client.ts                # Main client entry point
│   ├── service-worker-manager.ts # SW registration & management
│   └── components/
│       ├── visitor-counter.ts   # Visitor count component
│       ├── welcome-back.ts      # Returning visitor component
│       ├── guestbook-form.ts    # Entry submission form
│       ├── guestbook-list.ts    # Entry list display
│       └── offline-indicator.ts # Online/offline status indicator
├── dist/                        # Build output
├── server.ts                    # Hono server
├── db.ts                        # Database operations
└── package.json                 # Build scripts and dependencies
```

## 🛠️ Build Scripts

```json
{
  "build": "npm run build:ts && npm run sri:update",
  "build:ts": "tsdown src/client.ts --format esm -o dist/client",
  "build:typecheck": "tsc --noEmit",
  "sri:update": "node get-sri-hashes.cjs --update",
  "start": "node server.js",
  "dev": "node --experimental-strip-types server.ts"
}
```

### Build Process

1. **TypeScript Compilation**: `tsdown` bundles and compiles TypeScript
2. **SRI Hash Generation**: Generates integrity hashes for security
3. **Server Start**: Runs the Hono server with Node.js

## 🌐 Offline Functionality

### How It Works

1. **Service Worker Registration**
   - Automatically registered on page load
   - Caches static assets and API responses
   - Intercepts network requests

2. **Offline Submission**
   - User submits form while offline
   - Service worker intercepts POST request
   - Entry stored in IndexedDB queue
   - Returns 202 (Accepted) status
   - User sees "Entry saved! Will sync when online" notification

3. **Automatic Sync**
   - Browser detects connection restored
   - Service worker processes queue
   - Sends queued entries to API
   - Removes successfully synced entries
   - Refreshes guestbook list
   - Shows "Entry synced successfully!" notification

### Cache Strategy

- **Static Assets**: Cache first, network fallback
- **API GET**: Network first, cache fallback
- **API POST**: Network only, queue if offline

### Testing Offline Mode

See [OFFLINE-TESTING.md](./OFFLINE-TESTING.md) for detailed testing instructions.

**Quick Test in Chrome DevTools:**

1. Open DevTools (F12)
2. Go to Network tab
3. Check "Offline" checkbox
4. Submit a guestbook entry
5. Uncheck "Offline"
6. Watch entry sync automatically

## 📊 Database Schema

### Server Database (SQLite)

```sql
-- Visitor tracking
CREATE TABLE visitor_count (
  id INTEGER PRIMARY KEY,
  count INTEGER DEFAULT 0
);

-- User visits
CREATE TABLE user_visits (
  user_id TEXT PRIMARY KEY,
  visit_count INTEGER DEFAULT 0
);

-- Guestbook entries
CREATE TABLE entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  message TEXT NOT NULL,
  color TEXT DEFAULT '#4a90e2',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Client Database (IndexedDB)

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

## 🔧 API Endpoints

### Visitor Counter
- `GET /api/visitor-counter` - Get visitor count
- `POST /api/visitor-counter/increment` - Increment counter

### Welcome Back
- `POST /api/welcome-back/track` - Track user visit

### Guestbook
- `GET /api/guestbook/entries` - Get all entries
- `POST /api/guestbook/entries` - Create new entry

## 🎨 Components

### Visitor Counter
```html
<visitor-counter></visitor-counter>
```
Displays total site visitors with green terminal styling.

### Welcome Back
```html
<welcome-back></welcome-back>
```
Greets returning visitors and shows visit count.

### Guestbook Form
```html
<guestbook-form></guestbook-form>
```
Expanding form for submitting entries with color picker.

### Guestbook List
```html
<guestbook-list>
  <guestbook-form slot="form-slot"></guestbook-form>
</guestbook-list>
```
Displays all entries with colored borders.

### Offline Indicator
```html
<offline-indicator></offline-indicator>
```
Fixed position indicator showing online/offline status and queue count.

## 🔒 Security

### Subresource Integrity (SRI)

All external resources are loaded with SRI hashes:

```html
<script type="module" 
  src="https://esm.sh/preact@10.24.3"
  integrity="sha384-..."
  crossorigin="anonymous"></script>
```

### SRI Hash Management

```bash
# Generate SRI hashes
npm run sri

# Update HTML files with new hashes
npm run sri:update
```

## 🚢 Deployment

### Build for Production

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

### Environment Variables

- `NODE_ENV=production` - Enables template caching
- `PORT=8000` - Server port (default: 8000)

## 📝 Development Notes

### TypeScript Configuration

- **Target**: ES2022
- **Module**: ESNext
- **JSX**: preserve (handled by HTM)
- **Strict**: true

See [TYPESCRIPT-CONFIG.md](./TYPESCRIPT-CONFIG.md) for details.

### Git Workflow

Commit frequently during development:

```bash
git add -A
git commit -m "Description of changes"
```

### Zsh Commands

All build commands use zsh:

```bash
zsh -c 'npm run build'
```

## 🐛 Troubleshooting

### Service Worker Issues

1. **Service worker not registering**
   - Check browser console for errors
   - Ensure HTTPS or localhost
   - Clear browser cache and reload

2. **Offline sync not working**
   - Check DevTools > Application > Service Workers
   - Verify IndexedDB contains queued entries
   - Check Network tab for failed requests

3. **Cache not updating**
   - Update CACHE_NAME in service-worker.js
   - Unregister old service worker
   - Hard refresh (Ctrl+Shift+R)

### Build Issues

1. **TypeScript errors**
   - Run `npm run typecheck`
   - Check tsconfig.json settings

2. **SRI hash mismatch**
   - Run `npm run sri:update`
   - Clear browser cache

## 📚 Resources

- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Background Sync API](https://developer.mozilla.org/en-US/docs/Web/API/Background_Sync_API)
- [IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [Preact Documentation](https://preactjs.com/)
- [Hono Documentation](https://hono.dev/)

## 📄 License

ISC

## 👤 Author

Built for nan-falcon.exe.xyz

---

**Live Demo**: https://nan-falcon.exe.xyz:8000/
