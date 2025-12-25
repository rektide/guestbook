import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';

const dbPath = join(process.cwd(), 'sri-hashes.db');

let db: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (!db) {
    db = new DatabaseSync(dbPath);
  }
  return db;
}

/**
 * Get SRI hash for a resource (local file or external URL)
 */
export function getSriHash(resourcePath: string): string | null {
  try {
    const db = getDb();
    const stmt = db.prepare('SELECT hash FROM resource_hashes WHERE resource_path = ?');
    const result = stmt.get(resourcePath) as { hash: string } | undefined;
    return result ? result.hash : null;
  } catch (err) {
    console.error(`Failed to get SRI hash for ${resourcePath}:`, err);
    return null;
  }
}

/**
 * Get all SRI hashes as a key-value object
 */
export function getAllSriHashes(): Record<string, string> {
  try {
    const db = getDb();
    const stmt = db.prepare('SELECT resource_path, hash FROM resource_hashes');
    const results = stmt.all() as Array<{ resource_path: string; hash: string }>;
    
    const hashes: Record<string, string> = {};
    for (const row of results) {
      hashes[row.resource_path] = row.hash;
    }
    
    return hashes;
  } catch (err) {
    console.error('Failed to get all SRI hashes:', err);
    return {};
  }
}

/**
 * Get SRI hashes organized by type (local/external)
 */
export function getSriHashesByType(): { local: Record<string, string>; external: Record<string, string> } {
  try {
    const db = getDb();
    const stmt = db.prepare('SELECT resource_type, resource_path, hash FROM resource_hashes');
    const results = stmt.all() as Array<{ resource_type: string; resource_path: string; hash: string }>;
    
    const local: Record<string, string> = {};
    const external: Record<string, string> = {};
    
    for (const row of results) {
      if (row.resource_type === 'local') {
        local[row.resource_path] = row.hash;
      } else if (row.resource_type === 'external') {
        external[row.resource_path] = row.hash;
      }
    }
    
    return { local, external };
  } catch (err) {
    console.error('Failed to get SRI hashes by type:', err);
    return { local: {}, external: {} };
  }
}

/**
 * Get HTML content hash
 */
export function getHtmlHash(htmlPath: string): string | null {
  try {
    const db = getDb();
    const stmt = db.prepare('SELECT content_hash FROM html_hashes WHERE html_path = ?');
    const result = stmt.get(htmlPath) as { content_hash: string } | undefined;
    return result ? result.content_hash : null;
  } catch (err) {
    console.error(`Failed to get HTML hash for ${htmlPath}:`, err);
    return null;
  }
}
