# SRI Hash Management System - File Index

## 🚀 Start Here

**New to SRI?** → Read [README-SRI.md](./README-SRI.md) (5 min)

**Quick Reference?** → Open [sri-quick-reference.txt](./sri-quick-reference.txt)

**Need Current Hashes?** → Check [CURRENT-HASHES.txt](./CURRENT-HASHES.txt)

---

## 📂 All Files

### Scripts (Ready to Run)

| File | Size | Purpose | Usage |
|------|------|---------|-------|
| `get-sri-hashes.sh` | 2.2K | Bash version | `./get-sri-hashes.sh` |
| `get-sri-hashes.cjs` | 7.2K | Node.js with auto-update | `node get-sri-hashes.cjs [--update]` |
| `add-sri-scripts.sh` | 1.2K | Add npm scripts | `./add-sri-scripts.sh` |

### Documentation

| File | Size | Best For |
|------|------|----------|
| **README-SRI.md** | 5.1K | **First-time users** - Overview & quick start |
| **SRI-OVERVIEW.md** | 4.6K | Complete system overview with examples |
| **SRI-README.md** | 6.3K | Technical details & best practices |
| **sri-quick-reference.txt** | 8.8K | Cheat sheet with commands |
| **sri-summary.txt** | 3.1K | Brief summary |
| **CURRENT-HASHES.txt** | 532B | Latest hash values |
| **SRI-INDEX.md** | This file | File directory |

---

## 🎯 Quick Commands

```bash
# Display hashes
node get-sri-hashes.cjs

# Update HTML files
node get-sri-hashes.cjs --update

# Add to package.json
./add-sri-scripts.sh

# Then use npm scripts
npm run sri
npm run sri:update
npm run build:prod
```

---

## 📖 Reading Guide

### For Beginners
1. Start: [README-SRI.md](./README-SRI.md)
2. Try: `node get-sri-hashes.cjs`
3. Reference: [sri-quick-reference.txt](./sri-quick-reference.txt)

### For Advanced Users
1. Overview: [SRI-OVERVIEW.md](./SRI-OVERVIEW.md)
2. Technical: [SRI-README.md](./SRI-README.md)
3. Customize: Edit `get-sri-hashes.cjs`

### For Quick Reference
1. Commands: [sri-quick-reference.txt](./sri-quick-reference.txt)
2. Hashes: [CURRENT-HASHES.txt](./CURRENT-HASHES.txt)
3. Summary: [sri-summary.txt](./sri-summary.txt)

---

## 🔧 Configuration Files

The scripts monitor these resources:

### Local Files
- `dist/client.js` - Your client bundle

### External Resources
- `https://esm.sh/preact@10.24.3`
- `https://esm.sh/@preact/signals@1.3.2`
- `https://esm.sh/htm@3.1.1/preact?deps=preact@10.24.3`

### HTML Files
- `public/index.html` - Updated with --update flag

To modify, edit the `config` object in `get-sri-hashes.cjs`.

---

## ⚙️ Features by File

### get-sri-hashes.sh
✅ Simple bash implementation  
✅ No dependencies  
✅ Fast execution  
✅ Manual hash copying  

### get-sri-hashes.cjs
✅ Automatic HTML updates  
✅ Color-coded output  
✅ Error handling  
✅ Multiple hash algorithms  
✅ Configurable resources  

### add-sri-scripts.sh
✅ Backup package.json  
✅ Add npm scripts automatically  
✅ Safe updates  

---

## 📊 What Gets Updated

When you run `node get-sri-hashes.cjs --update`:

1. **Fetches** external resources from CDNs
2. **Reads** local built files
3. **Calculates** SHA-384 hashes
4. **Updates** `public/index.html` with new integrity attributes
5. **Reports** what changed

---

## 🔒 Security Features

- **SHA-384** cryptographic hashes
- **CDN compromise protection**
- **Tamper detection**
- **Browser-enforced verification**
- **CORS-compliant** (crossorigin="anonymous")

---

## 🆘 Troubleshooting

| Problem | Solution | See |
|---------|----------|-----|
| Integrity check failed | Regenerate hashes | README-SRI.md |
| File not found | Run build first | README-SRI.md |
| Can't fetch URL | Check connection | SRI-README.md |
| HTML not updating | Check file path | SRI-README.md |

---

## 📚 External Resources

- [MDN: Subresource Integrity](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)
- [W3C SRI Specification](https://www.w3.org/TR/SRI/)
- [SRI Hash Generator (Online)](https://www.srihash.org/)

---

## ✅ Next Steps

1. Read [README-SRI.md](./README-SRI.md)
2. Run `node get-sri-hashes.cjs`
3. Run `./add-sri-scripts.sh`
4. Test with `npm run sri:update`
5. Add to your workflow

---

**Last Updated**: December 2024  
**Project**: Guestbook  
**Purpose**: Secure resource loading with SRI
