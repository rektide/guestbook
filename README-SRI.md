# SRI Hash Scripts - README

## What This Is

A complete system for managing **Subresource Integrity (SRI)** hashes in your guestbook application. SRI hashes are cryptographic checksums that verify external resources haven't been tampered with.

## Files Created

```
get-sri-hashes.sh          → Bash script (simple, fast)
get-sri-hashes.cjs         → Node.js script (auto-update HTML)
add-sri-scripts.sh         → Adds npm scripts to package.json

SRI-OVERVIEW.md            → Start here - complete overview
SRI-README.md              → Full documentation
sri-quick-reference.txt    → Cheat sheet
sri-summary.txt            → Brief summary
CURRENT-HASHES.txt         → Latest hash values
README-SRI.md              → This file
```

## Quick Start (3 Options)

### Option 1: Bash Script (Simplest)
```bash
./get-sri-hashes.sh
```
Copy the displayed hashes into your HTML manually.

### Option 2: Node.js (Recommended)
```bash
# Display hashes
node get-sri-hashes.cjs

# Auto-update HTML files
node get-sri-hashes.cjs --update
```

### Option 3: NPM Integration (Best)
```bash
# One-time setup
./add-sri-scripts.sh

# Then use these commands
npm run sri              # Display hashes
npm run sri:update       # Update HTML files
npm run build:prod       # Build and update in one go
```

## What Resources Are Tracked?

### Local Files
- `dist/client.js` - Your compiled client bundle

### External CDN Resources
- `https://esm.sh/preact@10.24.3`
- `https://esm.sh/@preact/signals@1.3.2`
- `https://esm.sh/htm@3.1.1/preact?deps=preact@10.24.3`

### HTML Files
- `public/index.html` - Will be auto-updated with `--update` flag

## When to Use

Run the SRI update after:
- ✅ Building your project (`npm run build`)
- ✅ Updating dependencies
- ✅ Before deploying to production
- ✅ When you see "integrity check failed" errors

## Example Usage

```bash
# Standard workflow
npm run build                    # 1. Build your code
node get-sri-hashes.cjs --update # 2. Update SRI hashes
npm run dev                      # 3. Test locally
git push                         # 4. Deploy

# Or use the combined script
npm run build:prod               # Does steps 1-2 automatically
```

## How It Works

1. **Fetches** external resources from URLs
2. **Reads** local built files
3. **Calculates** SHA-384 cryptographic hashes
4. **Displays** the integrity attributes
5. **Updates** HTML files (with --update flag)

## HTML Example

Before (no SRI):
```html
<script src="https://esm.sh/preact@10.24.3"></script>
```

After (with SRI):
```html
<script src="https://esm.sh/preact@10.24.3"
        integrity="sha384-/pFbBxO2jKQVyiPGNHNeHzL8Q4alRjcIErmT6JlDV+yLFBlNWgBelAz7anPGMNc+"
        crossorigin="anonymous"></script>
```

⚠️ **Important**: The `crossorigin="anonymous"` attribute is required for SRI to work!

## Configuration

To add more resources, edit `get-sri-hashes.cjs`:

```javascript
const config = {
  resources: {
    external: [
      { url: 'https://cdn.example.com/lib.js', name: 'My Library' }
    ],
    local: [
      { path: 'dist/another.js', name: 'Another File' }
    ]
  },
  htmlFiles: [
    'public/index.html',
    'public/about.html'
  ]
};
```

## Troubleshooting

### Error: "integrity check failed"
**Solution**: Regenerate hashes
```bash
npm run build
node get-sri-hashes.cjs --update
```

### Error: "File not found"
**Solution**: Build first
```bash
npm run build
node get-sri-hashes.cjs
```

### External resource fetch fails
**Solution**: Check internet connection or try again

## Why Use SRI?

### Security Benefits
- 🛡️ **Prevents CDN attacks** - If a CDN is compromised, malicious code won't run
- 🔒 **Blocks tampering** - Files must match exactly or browser rejects them
- ✅ **Verifies integrity** - Cryptographic guarantee of file contents

### Real-World Example
```
Scenario: CDN gets hacked, attackers inject malicious code

Without SRI: 
  ❌ Malicious code runs on your users' browsers
  ❌ Data theft, crypto mining, etc.

With SRI:
  ✅ Browser detects hash mismatch
  ✅ Resource blocked automatically
  ✅ Error logged to console
  ✅ Users protected
```

## Browser Support

SRI works in:
- ✅ Chrome 45+
- ✅ Firefox 43+
- ✅ Safari 11.1+
- ✅ Edge 17+
- ✅ All modern browsers

Older browsers simply ignore the `integrity` attribute (graceful degradation).

## Additional Resources

- **[SRI-OVERVIEW.md](./SRI-OVERVIEW.md)** - Complete overview
- **[SRI-README.md](./SRI-README.md)** - Full documentation with examples
- **[sri-quick-reference.txt](./sri-quick-reference.txt)** - Quick cheat sheet
- **[MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)** - Official SRI documentation

## Next Steps

1. ✅ Read **SRI-OVERVIEW.md** for complete details
2. ✅ Run `./add-sri-scripts.sh` to integrate with npm
3. ✅ Test with `npm run sri`
4. ✅ Add to your deployment workflow
5. ✅ Commit these scripts to version control

## License

These scripts are provided as-is for use in your project. Feel free to modify and adapt them to your needs.

---

**Questions?** Check the other documentation files or run the scripts to see their output.
