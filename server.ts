import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import * as db from './db.ts';
import { Eta } from 'eta';
import { getAllSriHashes } from './sri-utils.ts';
import { join } from 'node:path';

const app = new Hono();

const PORT = 8000;

// Initialize Eta template engine
const eta = new Eta({
  views: join(process.cwd(), 'templates'),
  cache: process.env.NODE_ENV === 'production'
});

// API routes for visitor-counter component
const visitorCounter = new Hono();
visitorCounter.get('/', (c) => {
  const count = db.getVisitorCount();
  return c.json({ count });
});
visitorCounter.post('/increment', (c) => {
  const count = db.incrementVisitorCount();
  return c.json({ count });
});

// API routes for welcome-back component
const welcomeBack = new Hono();
welcomeBack.post('/track', async (c) => {
  const { userId } = await c.req.json();
  const count = db.incrementUserVisit(userId);
  const email = c.req.header('X-ExeDev-Email');
  return c.json({ count, email: email || null });
});

// API routes for guestbook component
const guestbook = new Hono();
guestbook.get('/entries', (c) => {
  const entries = db.getEntries();
  return c.json(entries);
});
guestbook.post('/entries', async (c) => {
  const { name, message, color } = await c.req.json();
  const email = c.req.header('X-ExeDev-Email');
  db.addEntry(name, message, color || '#4a90e2', email || undefined);
  return c.json({ success: true }, 201);
});

// Mount component API routes
app.route('/api/visitor-counter', visitorCounter);
app.route('/api/welcome-back', welcomeBack);
app.route('/api/guestbook', guestbook);

// Serve static files
app.use('/dist/*', serveStatic({ root: './' }));
app.use('/public/*', serveStatic({ root: './' }));

// Serve service worker with proper headers
app.get('/service-worker.js', serveStatic({ 
  root: './public',
  onNotFound: (path, c) => {
    console.log('Service worker not found:', path);
  }
}));

// Render index page with SRI hashes and user email
app.get('/', (c) => {
  const sri = getAllSriHashes();
  const email = c.req.header('X-ExeDev-Email');
  const html = eta.render('index.html.eta', { sri, email: email || null });
  return c.html(html);
});

serve({
  fetch: app.fetch,
  port: PORT,
});

console.log(`🚀 Guestbook server running at http://localhost:${PORT}`);
console.log(`🌍 Public URL: https://nan-falcon.exe.xyz:${PORT}/`);
