import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parse } from 'node:url';
import * as db from './db.ts';

const PORT = 8000;

const server = createServer(async (req, res) => {
  const parsedUrl = parse(req.url || '', true);
  const pathname = parsedUrl.pathname;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // API Routes
  if (pathname === '/api/entries' && req.method === 'GET') {
    const entries = db.getEntries();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(entries));
    return;
  }

  if (pathname === '/api/entries' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const { name, message } = JSON.parse(body);
      db.addEntry(name, message);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
    });
    return;
  }

  if (pathname === '/api/visitor-count' && req.method === 'GET') {
    const count = db.getVisitorCount();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ count }));
    return;
  }

  if (pathname === '/api/visitor-count' && req.method === 'POST') {
    const count = db.incrementVisitorCount();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ count }));
    return;
  }

  if (pathname === '/api/user-visit' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const { userId } = JSON.parse(body);
      const count = db.incrementUserVisit(userId);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ count }));
    });
    return;
  }

  // Static files
  if (pathname === '/' || pathname === '/index.html') {
    try {
      const html = await readFile(join(process.cwd(), 'public', 'index.html'), 'utf-8');
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(html);
    } catch (err) {
      res.writeHead(404);
      res.end('Not found');
    }
    return;
  }

  if (pathname?.startsWith('/dist/')) {
    try {
      const filePath = join(process.cwd(), pathname);
      const content = await readFile(filePath, 'utf-8');
      const ext = pathname.split('.').pop();
      const contentType = ext === 'js' ? 'application/javascript' : 'text/plain';
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    } catch (err) {
      res.writeHead(404);
      res.end('Not found');
    }
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`🚀 Guestbook server running at http://localhost:${PORT}`);
  console.log(`🌍 Public URL: https://nan-falcon.exe.xyz:${PORT}/`);
});
