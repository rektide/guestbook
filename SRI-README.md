# SRI Hash Generator Scripts

Two scripts are provided to generate and manage Subresource Integrity (SRI) hashes for your web resources.

## What is SRI?

Subresource Integrity (SRI) is a security feature that enables browsers to verify that resources they fetch (like scripts and stylesheets) are delivered without unexpected manipulation. It works by providing a cryptographic hash that the browser checks against the downloaded file.

### Benefits:
- **Security**: Protects against compromised CDNs or man-in-the-middle attacks
- **Integrity**: Ensures resources haven't been tampered with
- **Trust**: Verifies you're loading exactly what you expect

## Scripts

### 1. `get-sri-hashes.sh` (Bash Script)

Simple bash script using `curl` and `openssl`.

**Usage:**
```bash
./get-sri-hashes.sh
```

**Output:**
Displays SHA-384 hashes for all configured resources that you can manually copy into your HTML.

**Requirements:**
- `curl`
- `openssl`
- Bash shell

---

### 2. `get-sri-hashes.cjs` (Node.js Script)

More advanced Node.js script with automatic HTML updating capability.

**Usage:**

```bash
# Display hashes only
node get-sri-hashes.cjs

# Display hashes AND update HTML files automatically
node get-sri-hashes.cjs --update
```

**Features:**
- ✅ Generates SHA-384 hashes for external URLs
- ✅ Generates SHA-384 hashes for local files
- ✅ Automatically updates HTML files with `--update` flag
- ✅ Color-coded output
- ✅ Error handling
- ✅ No external dependencies (uses Node.js built-ins)

**Requirements:**
- Node.js 14+

## Configuration

Both scripts are configured to handle:

### External Resources:
- `https://esm.sh/preact@10.24.3`
- `https://esm.sh/@preact/signals@1.3.2`
- `https://esm.sh/htm@3.1.1/preact?deps=preact@10.24.3`

### Local Resources:
- `dist/client.js`

To add more resources, edit the configuration section in each script:

**In `get-sri-hashes.sh`:**
```bash
# Add more calls at the end:
generate_sri_from_url "https://example.com/script.js" "My Script"
generate_sri_from_file "path/to/file.js" "My Local File"
```

**In `get-sri-hashes.cjs`:**
```javascript
const config = {
  resources: {
    external: [
      { url: 'https://example.com/script.js', name: 'My Script' }
    ],
    local: [
      { path: 'path/to/file.js', name: 'My Local File' }
    ]
  },
  htmlFiles: [
    'public/index.html',
    'public/other.html'  // Add more HTML files here
  ]
};
```

## HTML Integration

SRI hashes are added to `<script>` and `<link>` tags:

### For Scripts:
```html
<script type="module" 
        src="/dist/client.js" 
        integrity="sha384-fIYtQvf+oUuzg3f2dZL2qrorN75GrBDwJIqf7f9li7nadwKZEnF/TcyeGr/r0XMw"
        crossorigin="anonymous"></script>
```

### For Preload Links:
```html
<link rel="modulepreload" 
      href="https://esm.sh/preact@10.24.3" 
      integrity="sha384-/pFbBxO2jKQVyiPGNHNeHzL8Q4alRjcIErmT6JlDV+yLFBlNWgBelAz7anPGMNc+"
      crossorigin="anonymous">
```

### For Stylesheets:
```html
<link rel="stylesheet" 
      href="https://cdn.example.com/style.css"
      integrity="sha384-..."
      crossorigin="anonymous">
```

**Important:** The `crossorigin="anonymous"` attribute is required when using SRI with external resources.

## Workflow

### Development Workflow:

1. **During Development:**
   ```bash
   # Build your assets
   npm run build
   
   # Generate and update SRI hashes
   node get-sri-hashes.cjs --update
   ```

2. **Before Deployment:**
   ```bash
   # Verify all hashes are current
   node get-sri-hashes.cjs
   
   # If any hashes are outdated, update:
   node get-sri-hashes.cjs --update
   ```

3. **After Updating Dependencies:**
   ```bash
   # External dependencies changed? Update their hashes:
   node get-sri-hashes.cjs --update
   ```

### NPM Scripts Integration:

Add to your `package.json`:

```json
{
  "scripts": {
    "build": "vite build",
    "sri": "node get-sri-hashes.cjs",
    "sri:update": "node get-sri-hashes.cjs --update",
    "build:production": "npm run build && npm run sri:update"
  }
}
```

Then use:
```bash
npm run sri          # Check hashes
npm run sri:update   # Update hashes
npm run build:production  # Build and update in one command
```

## Hash Algorithm

Both scripts use **SHA-384** by default, which provides a good balance of security and performance.

### Why SHA-384?
- **Secure**: Cryptographically strong
- **Standard**: Widely supported by browsers
- **Efficient**: Faster than SHA-512 with sufficient security

### Alternative Algorithms:

You can also use:
- `sha256` - Faster but less secure
- `sha512` - More secure but slower

To change in `get-sri-hashes.cjs`:
```javascript
const config = {
  hashAlgorithm: 'sha512',  // Change from 'sha384'
  // ...
};
```

## Troubleshooting

### "Integrity check failed" in browser console

**Cause:** The downloaded file doesn't match the integrity hash.

**Solutions:**
1. Regenerate the hash: `node get-sri-hashes.cjs --update`
2. Clear browser cache
3. Verify the file hasn't been modified
4. For local files, ensure build is up to date

### Script fails to fetch external resource

**Cause:** Network issues or URL changed.

**Solutions:**
1. Check internet connection
2. Verify URL is still valid
3. Check if CDN is experiencing issues
4. Try again in a few moments

### "File not found" for local resources

**Cause:** Build output doesn't exist.

**Solutions:**
1. Run your build command first: `npm run build`
2. Verify the file path in the configuration
3. Check that your build is producing the expected output

## Security Best Practices

1. **Always use HTTPS** for external resources
2. **Pin versions** of external dependencies (avoid `@latest`)
3. **Regenerate hashes** after any dependency update
4. **Use `crossorigin="anonymous"`** with SRI
5. **Monitor for hash mismatches** in production (check error logs)
6. **Automate** SRI updates in your CI/CD pipeline

## Browser Support

SRI is supported in:
- ✅ Chrome 45+
- ✅ Firefox 43+
- ✅ Safari 11.1+
- ✅ Edge 17+
- ✅ Opera 32+

For older browsers, the integrity attribute is simply ignored (graceful degradation).

## Additional Resources

- [MDN: Subresource Integrity](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)
- [W3C SRI Specification](https://www.w3.org/TR/SRI/)
- [SRI Hash Generator (Online Tool)](https://www.srihash.org/)

## License

These scripts are provided as-is for use in your project.
