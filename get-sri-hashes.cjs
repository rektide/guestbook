#!/usr/bin/env node

/**
 * SRI Hash Generator and Updater
 * 
 * This script:
 * 1. Generates SRI hashes for external dependencies
 * 2. Generates SRI hashes for local built files
 * 3. Optionally updates HTML files with the correct hashes
 * 
 * Usage:
 *   node get-sri-hashes.js              # Display hashes only
 *   node get-sri-hashes.js --update     # Update HTML files
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const { DatabaseSync } = require('node:sqlite');

const colors = {
  reset: '\x1b[0m',
  blue: '\x1b[34m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
};

// Initialize SQLite database
const dbPath = path.join(process.cwd(), 'sri-hashes.db');
const db = new DatabaseSync(dbPath);

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS resource_hashes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    resource_type TEXT NOT NULL,
    resource_path TEXT NOT NULL UNIQUE,
    hash TEXT NOT NULL,
    algorithm TEXT NOT NULL DEFAULT 'sha384',
    updated_at INTEGER NOT NULL
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS html_hashes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    html_path TEXT NOT NULL UNIQUE,
    content_hash TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  )
`);

// Helper functions for database
function saveResourceHash(type, resourcePath, hash, algorithm = 'sha384') {
  const stmt = db.prepare(`
    INSERT INTO resource_hashes (resource_type, resource_path, hash, algorithm, updated_at)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(resource_path) DO UPDATE SET
      hash = excluded.hash,
      algorithm = excluded.algorithm,
      updated_at = excluded.updated_at
  `);
  stmt.run(type, resourcePath, hash, algorithm, Date.now());
}

function getResourceHash(resourcePath) {
  const stmt = db.prepare('SELECT hash, algorithm FROM resource_hashes WHERE resource_path = ?');
  return stmt.get(resourcePath);
}

function saveHtmlHash(htmlPath, contentHash) {
  const stmt = db.prepare(`
    INSERT INTO html_hashes (html_path, content_hash, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(html_path) DO UPDATE SET
      content_hash = excluded.content_hash,
      updated_at = excluded.updated_at
  `);
  stmt.run(htmlPath, contentHash, Date.now());
}

function getHtmlHash(htmlPath) {
  const stmt = db.prepare('SELECT content_hash FROM html_hashes WHERE html_path = ?');
  const result = stmt.get(htmlPath);
  return result ? result.content_hash : null;
}

// Configuration
const config = {
  hashAlgorithm: 'sha384',
  resources: {
    external: [
      { 
        url: 'https://esm.sh/preact@10.24.3',
        name: 'Preact'
      },
      { 
        url: 'https://esm.sh/@preact/signals@1.3.2',
        name: 'Preact Signals'
      },
      { 
        url: 'https://esm.sh/htm@3.1.1/preact?deps=preact@10.24.3',
        name: 'HTM for Preact'
      }
    ],
    local: [
      {
        path: 'dist/client.js',
        name: 'Client Bundle'
      }
    ]
  },
  htmlFiles: [
    'public/index.html'
  ]
};

// Generate SRI hash from content
function generateSriHash(content, algorithm = 'sha384') {
  const hash = crypto.createHash(algorithm).update(content).digest('base64');
  return `${algorithm}-${hash}`;
}

// Fetch content from URL
function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    
    client.get(url, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        // Follow redirects
        return fetchUrl(res.headers.location).then(resolve).catch(reject);
      }
      
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode}: ${url}`));
        return;
      }
      
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
}

// Get hash for external resource
async function getExternalHash(resource) {
  try {
    console.log(`${colors.yellow}Fetching:${colors.reset} ${resource.name}`);
    console.log(`${colors.yellow}URL:${colors.reset} ${resource.url}`);
    
    const content = await fetchUrl(resource.url);
    const hash = generateSriHash(content, config.hashAlgorithm);
    
    console.log(`${colors.green}Hash:${colors.reset} ${hash}\n`);
    
    // Save to database
    saveResourceHash('external', resource.url, hash, config.hashAlgorithm);
    
    return {
      ...resource,
      hash,
      integrity: `integrity="${hash}"`
    };
  } catch (error) {
    console.error(`${colors.red}ERROR:${colors.reset} ${error.message}\n`);
    return {
      ...resource,
      error: error.message
    };
  }
}

// Get hash for local file
function getLocalHash(resource) {
  try {
    const filepath = path.join(process.cwd(), resource.path);
    
    if (!fs.existsSync(filepath)) {
      console.log(`${colors.yellow}WARNING:${colors.reset} File not found: ${resource.path}\n`);
      return {
        ...resource,
        error: 'File not found'
      };
    }
    
    console.log(`${colors.yellow}Processing:${colors.reset} ${resource.name}`);
    console.log(`${colors.yellow}File:${colors.reset} ${resource.path}`);
    
    const content = fs.readFileSync(filepath);
    const hash = generateSriHash(content, config.hashAlgorithm);
    
    console.log(`${colors.green}Hash:${colors.reset} ${hash}\n`);
    
    // Save to database
    saveResourceHash('local', resource.path, hash, config.hashAlgorithm);
    
    return {
      ...resource,
      hash,
      integrity: `integrity="${hash}"`
    };
  } catch (error) {
    console.error(`${colors.red}ERROR:${colors.reset} ${error.message}\n`);
    return {
      ...resource,
      error: error.message
    };
  }
}

// Update HTML files with new hashes
function updateHtmlFiles(localHashes, externalHashes) {
  const allHashes = [...localHashes, ...externalHashes];
  let updated = 0;
  
  for (const htmlFile of config.htmlFiles) {
    const filepath = path.join(process.cwd(), htmlFile);
    
    if (!fs.existsSync(filepath)) {
      console.log(`${colors.yellow}WARNING:${colors.reset} HTML file not found: ${htmlFile}`);
      continue;
    }
    
    let content = fs.readFileSync(filepath, 'utf8');
    const originalContent = content;
    let modified = false;
    
    // Update local file hashes
    for (const resource of localHashes) {
      if (resource.error) continue;
      
      const prevHash = getResourceHash(resource.path);
      const hashChanged = !prevHash || prevHash.hash !== resource.hash;
      
      const srcPattern = new RegExp(
        `(<(?:script|link)[^>]*(?:src|href)="${resource.path.replace(/\//g, '\\/')}"[^>]*?)integrity="[^"]*"`,
        'g'
      );
      
      if (srcPattern.test(content)) {
        content = content.replace(
          srcPattern,
          `$1${resource.integrity}`
        );
        modified = true;
        if (hashChanged) {
          console.log(`${colors.green}✓${colors.reset} Updated hash for ${resource.path} ${colors.yellow}(CHANGED)${colors.reset}`);
        } else {
          console.log(`${colors.green}✓${colors.reset} Updated hash for ${resource.path} (unchanged)`);
        }
      }
    }
    
    // Update external URL hashes
    for (const resource of externalHashes) {
      if (resource.error) continue;
      
      const prevHash = getResourceHash(resource.url);
      const hashChanged = !prevHash || prevHash.hash !== resource.hash;
      
      const urlPattern = new RegExp(
        `(<(?:script|link)[^>]*(?:src|href)="${resource.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*?)integrity="[^"]*"`,
        'g'
      );
      
      if (urlPattern.test(content)) {
        content = content.replace(
          urlPattern,
          `$1${resource.integrity}`
        );
        modified = true;
        if (hashChanged) {
          console.log(`${colors.green}✓${colors.reset} Updated hash for ${resource.name} ${colors.yellow}(CHANGED)${colors.reset}`);
        } else {
          console.log(`${colors.green}✓${colors.reset} Updated hash for ${resource.name} (unchanged)`);
        }
      }
    }
    
    if (modified) {
      fs.writeFileSync(filepath, content, 'utf8');
      
      // Calculate and save HTML file hash
      const htmlHash = generateSriHash(Buffer.from(content), config.hashAlgorithm);
      saveHtmlHash(htmlFile, htmlHash);
      
      console.log(`${colors.green}✓${colors.reset} Updated ${htmlFile}`);
      console.log(`${colors.green}  HTML hash:${colors.reset} ${htmlHash}\n`);
      updated++;
    } else {
      // Still save the HTML hash even if no changes
      const htmlHash = generateSriHash(Buffer.from(content), config.hashAlgorithm);
      const prevHash = getHtmlHash(htmlFile);
      
      if (prevHash !== htmlHash) {
        saveHtmlHash(htmlFile, htmlHash);
        console.log(`${colors.blue}○${colors.reset} No resource changes for ${htmlFile}`);
        console.log(`${colors.blue}  HTML hash updated:${colors.reset} ${htmlHash}\n`);
      } else {
        console.log(`${colors.yellow}○${colors.reset} No changes for ${htmlFile}\n`);
      }
    }
  }
  
  return updated;
}

// Display stored hashes from database
function displayStoredHashes() {
  console.log(`\n${colors.blue}=== Stored Hashes (from database) ===${colors.reset}\n`);
  
  const resources = db.prepare('SELECT * FROM resource_hashes ORDER BY resource_type, resource_path').all();
  const htmlFiles = db.prepare('SELECT * FROM html_hashes ORDER BY html_path').all();
  
  if (resources.length > 0) {
    console.log(`${colors.yellow}Resources:${colors.reset}`);
    for (const res of resources) {
      const timestamp = new Date(res.updated_at).toLocaleString();
      console.log(`  [${res.resource_type}] ${res.resource_path}`);
      console.log(`    Hash: ${res.algorithm}-${res.hash.substring(res.algorithm.length + 1)}`);
      console.log(`    Updated: ${timestamp}`);
    }
    console.log();
  }
  
  if (htmlFiles.length > 0) {
    console.log(`${colors.yellow}HTML Files:${colors.reset}`);
    for (const html of htmlFiles) {
      const timestamp = new Date(html.updated_at).toLocaleString();
      console.log(`  ${html.html_path}`);
      console.log(`    Content hash: ${html.content_hash}`);
      console.log(`    Updated: ${timestamp}`);
    }
    console.log();
  }
  
  if (resources.length === 0 && htmlFiles.length === 0) {
    console.log(`${colors.yellow}No hashes stored yet. Run with --update to generate.${colors.reset}\n`);
  }
}

// Main function
async function main() {
  const shouldUpdate = process.argv.includes('--update') || process.argv.includes('-u');
  const shouldShowStored = process.argv.includes('--stored') || process.argv.includes('-s');
  
  console.log(`${colors.blue}=== SRI Hash Generator ===${colors.reset}\n`);
  
  // Show stored hashes if requested
  if (shouldShowStored) {
    displayStoredHashes();
    return;
  }
  
  // Process local resources
  console.log(`${colors.blue}=== Local Resources ===${colors.reset}\n`);
  const localHashes = config.resources.local.map(getLocalHash);
  
  // Process external resources
  console.log(`${colors.blue}=== External Resources ===${colors.reset}\n`);
  const externalHashes = await Promise.all(
    config.resources.external.map(getExternalHash)
  );
  
  // Display summary
  console.log(`${colors.blue}=== Summary ===${colors.reset}\n`);
  
  const allResults = [...localHashes, ...externalHashes];
  const successful = allResults.filter(r => !r.error).length;
  const failed = allResults.filter(r => r.error).length;
  
  console.log(`${colors.green}✓${colors.reset} Successfully generated: ${successful}`);
  if (failed > 0) {
    console.log(`${colors.red}✗${colors.reset} Failed: ${failed}`);
  }
  
  // Update HTML files if requested
  if (shouldUpdate) {
    console.log(`\n${colors.blue}=== Updating HTML Files ===${colors.reset}\n`);
    const updated = updateHtmlFiles(localHashes, externalHashes);
    console.log(`${colors.green}✓${colors.reset} Updated ${updated} file(s)`);
  } else {
    console.log(`\n${colors.yellow}Tips:${colors.reset}`);
    console.log(`  --update    Update HTML files automatically`);
    console.log(`  --stored    Show all stored hashes from database`);
  }
  
  // Always show database location
  console.log(`\n${colors.blue}Database:${colors.reset} ${dbPath}`);
}

// Run
main().catch(error => {
  console.error(`${colors.red}Fatal error:${colors.reset}`, error);
  process.exit(1);
});
