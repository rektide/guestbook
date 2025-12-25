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

**Run without building:**
```bash
npm run dev
```

This uses Node.js `--experimental-strip-types` to run TypeScript directly!

**Local:** http://localhost:8000

**Public URL (when deployed on exe.dev):** https://nan-falcon.exe.xyz:8000/

## Build for Production

```bash
npm run build
npm start
```

## Components

All components are Web Components using Preact and signals:

- `<visitor-counter>` - Shows total visitor count
- `<welcome-back>` - Welcomes users and tracks their visits
- `<guestbook-form>` - Form to submit entries
- `<guestbook-list>` - Displays all guestbook entries

## Architecture

- **TypeScript imports** - Always use `.ts` extension
- **Web Components** - Encapsulated with Shadow DOM
- **Signals** - Reactive state without virtual DOM diffing
- **SQLite** - Node.js built-in database (no external dependencies)
- **Component-based APIs** - Each component has its own API namespace:
  - `/api/visitor-counter` - Visitor counter endpoints
  - `/api/welcome-back` - User visit tracking endpoints
  - `/api/guestbook` - Guestbook entry endpoints
