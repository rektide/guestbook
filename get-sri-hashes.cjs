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

const colors = {
  reset: '\x1b[0m',
  blue: '\x1b[34m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
};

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
    let modified = false;
    
    // Update local file hashes
    for (const resource of localHashes) {
      if (resource.error) continue;
      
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
        console.log(`${colors.green}✓${colors.reset} Updated hash for ${resource.path}`);
      }
    }
    
    // Update external URL hashes
    for (const resource of externalHashes) {
      if (resource.error) continue;
      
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
        console.log(`${colors.green}✓${colors.reset} Updated hash for ${resource.name}`);
      }
    }
    
    if (modified) {
      fs.writeFileSync(filepath, content, 'utf8');
      console.log(`${colors.green}✓${colors.reset} Updated ${htmlFile}\n`);
      updated++;
    } else {
      console.log(`${colors.yellow}○${colors.reset} No changes needed for ${htmlFile}\n`);
    }
  }
  
  return updated;
}

// Main function
async function main() {
  const shouldUpdate = process.argv.includes('--update') || process.argv.includes('-u');
  
  console.log(`${colors.blue}=== SRI Hash Generator ===${colors.reset}\n`);
  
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
    console.log(`\n${colors.yellow}Tip:${colors.reset} Run with --update flag to automatically update HTML files`);
  }
}

// Run
main().catch(error => {
  console.error(`${colors.red}Fatal error:${colors.reset}`, error);
  process.exit(1);
});
