# Guestbook App

A modern guestbook application built with:

- **Preact** - Lightweight React alternative
- **@preact/signals** - Reactive state management
- **Web Components** - Custom elements for encapsulation
- **TypeScript** - Type safety
- **tsdown** - Fast TypeScript bundler
- **Hono** - Fast web framework
- **Node.js SQLite** - Built-in database support

## Features

- 📝 Sign the guestbook with your name and message
- 🎨 Pick a color for your entry (8 color options)
- 👥 Total visitor counter (increments on page load)
- 👋 Personalized welcome message with visit count tracking
- 💾 SQLite database storage
- ⚡ Fast development with Node.js type stripping

## Development

### Prerequisites
- Node.js v24+ (with `--experimental-strip-types` support)
- npm

### Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

**Local:** http://localhost:8000  
**Public URL (when deployed on exe.dev):** https://nan-falcon.exe.xyz:8000/

The dev server uses Node.js `--experimental-strip-types` to run TypeScript directly without a build step!

### Building

```bash
# Build client bundle and update SRI hashes
npm run build

# Or just build TypeScript without SRI update
npm run build:ts
```

The build process:
1. Compiles `src/client.ts` → `dist/client.mjs` with tsdown
2. Creates symlink `dist/client.js` → `dist/client.mjs`
3. Generates SRI hashes for all resources
4. Saves hashes to `sri-hashes.db`
5. Server automatically serves correct hashes from database

### SRI Hash Management

```bash
# View current SRI hashes
npm run sri

# View stored hashes from database
npm run sri -- --stored

# Update SRI hashes (usually not needed, done by build)
npm run sri:update
```

SRI hashes are **automatically** managed:
- Stored in `sri-hashes.db` SQLite database
- Updated on every build
- Dynamically inserted into HTML via Eta templates
- No manual hash updates needed!

### Making Changes

**Frontend changes:**
```bash
# 1. Edit components in src/components/
# 2. Build
npm run build
# 3. Refresh browser (server auto-serves new hashes)
```

**Backend changes:**
```bash
# Edit server.ts or db.ts
# Restart dev server (Ctrl+C then npm run dev)
```

**Template changes:**
```bash
# Edit templates/index.html.eta
# Refresh browser (no build needed)
```

## Components

All components are Web Components using Preact and signals:

- `<visitor-counter>` - Shows total visitor count
- `<welcome-back>` - Welcomes users and tracks their visits
- `<guestbook-form>` - Form to submit entries
- `<guestbook-list>` - Displays all guestbook entries

## Project Structure

```
.
├── src/
│   ├── client.ts              # Client entry point
│   └── components/            # Web Components
│       ├── visitor-counter.ts
│       ├── welcome-back.ts
│       ├── guestbook-form.ts
│       └── guestbook-list.ts
├── templates/
│   └── index.html.eta        # HTML template with SRI variables
├── dist/                     # Built client bundle
│   ├── client.mjs
│   └── client.js -> client.mjs
├── server.ts                 # Hono server
├── db.ts                     # Database functions
├── sri-utils.ts              # SRI hash retrieval utilities
├── get-sri-hashes.cjs        # SRI hash generator script
├── sri-hashes.db             # SQLite database for SRI hashes
├── guestbook.db              # SQLite database for app data
└── README.md
```

## Architecture

- **TypeScript imports** - Always use `.ts` extension
- **Web Components** - Custom elements WITHOUT Shadow DOM (for easier styling)
- **Signals** - Reactive state without virtual DOM diffing
- **SQLite** - Node.js built-in database (no external dependencies)
- **Eta Templates** - Server-side HTML rendering with SRI hash injection
- **SRI Security** - All resources have integrity hashes stored in database
- **Component-based APIs** - Each component has its own API namespace:
  - `/api/visitor-counter` - Visitor counter endpoints
  - `/api/welcome-back` - User visit tracking endpoints
  - `/api/guestbook` - Guestbook entry endpoints

## SRI (Subresource Integrity) System

This project includes a complete automated SRI hash management system:

1. **Generation**: `get-sri-hashes.cjs` generates hashes for all resources
2. **Storage**: Hashes stored in `sri-hashes.db` SQLite database
3. **Retrieval**: `sri-utils.ts` provides functions to read hashes
4. **Injection**: Server uses Eta templates to inject hashes into HTML
5. **Automation**: `npm run build` updates everything automatically

**Benefits:**
- Protects against compromised CDNs
- Verifies resource integrity
- Automatic updates on build
- No manual hash management

**Configuration:** Edit `get-sri-hashes.cjs` to add/remove resources
