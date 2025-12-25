# SRI Hash Management - Complete Overview

## 📦 What You Got

I've created a complete SRI (Subresource Integrity) hash management system for your guestbook project with 5 files:

### Scripts (Executable)
1. **`get-sri-hashes.sh`** - Bash script for quick hash generation
2. **`get-sri-hashes.cjs`** - Node.js script with auto-update capability
3. **`add-sri-scripts.sh`** - Helper to add npm scripts to package.json

### Documentation
4. **`SRI-README.md`** - Comprehensive guide with examples and best practices
5. **`sri-quick-reference.txt`** - Quick reference cheat sheet
6. **`sri-summary.txt`** - Brief overview and quick start

## 🚀 Quick Start

### Option 1: Quick Check (Bash)
```bash
./get-sri-hashes.sh
```
- Fast and simple
- Copy hashes manually to HTML

### Option 2: Full Power (Node.js)
```bash
# Just display
node get-sri-hashes.cjs

# Display and update HTML
node get-sri-hashes.cjs --update
```
- Automatically updates HTML files
- Better error handling
- Color-coded output

### Option 3: Integrate with npm
```bash
# Add to package.json
./add-sri-scripts.sh

# Then use
npm run sri
npm run sri:update
npm run build:prod
```

## 📋 Current Configuration

### Local Resources
- ✅ `dist/client.js` - Your built client bundle

### External Resources
- ✅ `https://esm.sh/preact@10.24.3`
- ✅ `https://esm.sh/@preact/signals@1.3.2`
- ✅ `https://esm.sh/htm@3.1.1/preact?deps=preact@10.24.3`

### HTML Files Monitored
- ✅ `public/index.html`

## 🔧 How to Customize

### Add More Resources

**In `get-sri-hashes.cjs`**, find the config section:

```javascript
const config = {
  resources: {
    external: [
      { url: 'https://example.com/lib.js', name: 'My Library' }
    ],
    local: [
      { path: 'dist/another.js', name: 'Another Bundle' }
    ]
  },
  htmlFiles: [
    'public/index.html',
    'public/about.html'  // Add more HTML files
  ]
};
```

### Change Hash Algorithm

Default is SHA-384, but you can use SHA-256 or SHA-512:

```javascript
const config = {
  hashAlgorithm: 'sha512',  // or 'sha256'
  // ...
};
```

## 🎯 Typical Workflow

```bash
# 1. Make code changes
vim src/client.ts

# 2. Build
npm run build

# 3. Update SRI hashes
npm run sri:update

# 4. Test
npm run dev

# 5. Deploy
git add .
git commit -m "Updated feature"
git push
```

## 🔒 Why SRI?

SRI protects your users by:
- ✅ Detecting CDN compromises
- ✅ Preventing man-in-the-middle attacks
- ✅ Ensuring integrity of external resources
- ✅ Providing cryptographic verification

Example of a compromised CDN:
```
Without SRI: Malicious code runs silently ❌
With SRI:    Browser blocks it immediately ✅
```

## 📊 Current Hashes (Generated Just Now)

```
dist/client.js
sha384-fIYtQvf+oUuzg3f2dZL2qrorN75GrBDwJIqf7f9li7nadwKZEnF/TcyeGr/r0XMw

esm.sh/preact@10.24.3
sha384-/pFbBxO2jKQVyiPGNHNeHzL8Q4alRjcIErmT6JlDV+yLFBlNWgBelAz7anPGMNc+

esm.sh/@preact/signals@1.3.2
sha384-ud9ODwDAxoTnCF9Yc2F6JSGY+ife65fqVAY/dddvnAu2YkdIUlVxCqEnyQUNNdf5

esm.sh/htm@3.1.1/preact
sha384-QbGW7uoKCx5xsgm3aPynxtfLV9lf9WPjRnJT7gLxp7pAPBcZfXF8NNuM1j+UsqKt
```

## 🐛 Troubleshooting

### "Integrity check failed" error in browser
```bash
# Rebuild and update
npm run build
npm run sri:update
```

### "File not found" error
```bash
# Build first
npm run build
node get-sri-hashes.cjs
```

### Can't fetch external resource
- Check internet connection
- Verify URL is still valid
- Check if CDN is up

### Hashes don't update in HTML
- Check file permissions
- Verify HTML file path in config
- Run with --update flag

## 📚 Further Reading

- **SRI-README.md** - Full documentation
- **sri-quick-reference.txt** - Cheat sheet
- [MDN: Subresource Integrity](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)
- [W3C SRI Spec](https://www.w3.org/TR/SRI/)

## 🎓 Pro Tips

1. **Automate in CI/CD**: Add `npm run sri:update` to your deployment pipeline
2. **Version external deps**: Always pin versions (e.g., `@10.24.3` not `@latest`)
3. **Monitor failures**: Set up alerts for SRI failures in production
4. **Use HTTPS**: SRI only works with HTTPS resources
5. **Keep updated**: Regenerate after any dependency update

## ✅ Next Steps

1. Run `./add-sri-scripts.sh` to add npm scripts
2. Test with `npm run sri`
3. Add to your build process
4. Commit these scripts to your repo
5. Document in your project README

## 🆘 Need Help?

Run any script with no arguments to see usage info:
```bash
./get-sri-hashes.sh
node get-sri-hashes.cjs
./add-sri-scripts.sh
```

Or check the documentation files included.

---

**Created**: December 2024  
**For**: Guestbook Project  
**Purpose**: Secure resource loading with SRI
