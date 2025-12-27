import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';

const db = new DatabaseSync(join(process.cwd(), 'guestbook.db'));

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS guestbook (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    message TEXT NOT NULL,
    color TEXT DEFAULT '#4a90e2',
    timestamp INTEGER NOT NULL
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS visitors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    count INTEGER NOT NULL DEFAULT 0
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS user_visits (
    user_id TEXT PRIMARY KEY,
    visit_count INTEGER NOT NULL DEFAULT 0
  )
`);

// Add email column to guestbook table if it doesn't exist
try {
  db.exec(`ALTER TABLE guestbook ADD COLUMN email TEXT`);
} catch (e) {
  // Column already exists, ignore error
}

// Initialize visitor count if not exists
const countRow = db.prepare('SELECT count FROM visitors WHERE id = 1').get();
if (!countRow) {
  db.prepare('INSERT INTO visitors (id, count) VALUES (1, 0)').run();
}

export interface GuestbookEntry {
  id: number;
  name: string;
  message: string;
  color: string;
  timestamp: number;
  email?: string;
}

export function addEntry(name: string, message: string, color: string = '#4a90e2', email?: string): void {
  const stmt = db.prepare('INSERT INTO guestbook (name, message, color, timestamp, email) VALUES (?, ?, ?, ?, ?)');
  stmt.run(name, message, color, Date.now(), email || null);
}

export function getEntries(): GuestbookEntry[] {
  const stmt = db.prepare('SELECT * FROM guestbook ORDER BY timestamp DESC');
  return stmt.all() as GuestbookEntry[];
}

export function incrementVisitorCount(): number {
  db.prepare('UPDATE visitors SET count = count + 1 WHERE id = 1').run();
  const row = db.prepare('SELECT count FROM visitors WHERE id = 1').get() as { count: number };
  return row.count;
}

export function getVisitorCount(): number {
  const row = db.prepare('SELECT count FROM visitors WHERE id = 1').get() as { count: number };
  return row.count;
}

export function incrementUserVisit(userId: string): number {
  const existing = db.prepare('SELECT visit_count FROM user_visits WHERE user_id = ?').get(userId) as { visit_count: number } | undefined;
  
  if (existing) {
    db.prepare('UPDATE user_visits SET visit_count = visit_count + 1 WHERE user_id = ?').run(userId);
    return existing.visit_count + 1;
  } else {
    db.prepare('INSERT INTO user_visits (user_id, visit_count) VALUES (?, 1)').run(userId);
    return 1;
  }
}

export function getUserVisitCount(userId: string): number {
  const row = db.prepare('SELECT visit_count FROM user_visits WHERE user_id = ?').get(userId) as { visit_count: number } | undefined;
  return row ? row.visit_count : 0;
}
