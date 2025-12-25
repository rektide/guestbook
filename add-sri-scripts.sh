#!/bin/bash

# Script to add SRI-related npm scripts to package.json

echo "Adding SRI scripts to package.json..."

# Check if package.json exists
if [ ! -f "package.json" ]; then
    echo "Error: package.json not found!"
    exit 1
fi

# Backup package.json
cp package.json package.json.backup
echo "✓ Created backup: package.json.backup"

# Use Node.js to update package.json
node -e '
const fs = require("fs");
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));

// Add SRI scripts
pkg.scripts = pkg.scripts || {};
pkg.scripts.sri = "node get-sri-hashes.cjs";
pkg.scripts["sri:update"] = "node get-sri-hashes.cjs --update";
pkg.scripts["build:prod"] = "npm run build && npm run sri:update";

// Write back with nice formatting
fs.writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
console.log("✓ Added SRI scripts to package.json");
'

echo ""
echo "Added scripts:"
echo "  - npm run sri          # Display current hashes"
echo "  - npm run sri:update   # Update HTML files with new hashes"
echo "  - npm run build:prod   # Build and update SRI hashes"
echo ""
echo "To restore the original package.json: mv package.json.backup package.json"
