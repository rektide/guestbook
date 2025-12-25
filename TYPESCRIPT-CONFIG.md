# TypeScript Configuration

## Overview
This project is configured to use TypeScript with Node.js native type stripping (experimental feature).

## Features Configured

### ✅ Zsh Shell
- Default shell set to zsh in `~/.zshrc`
- Mise integration for Node.js version management
- Automatic NODE_OPTIONS for TypeScript support

### ✅ TypeScript Native Preview
- Uses Node.js `--experimental-strip-types` flag
- No transpilation needed for development
- Direct execution of `.ts` files
- Import TypeScript files with `.ts` extensions

### ✅ Type Checking Scripts
- `npm run build:typecheck` - Run TypeScript compiler with --noEmit
- `npm run typecheck` - Alias for type checking
- Both scripts use `tsc --noEmit` (no output files, just type checking)

### ✅ TypeScript Import Support
- `allowImportingTsExtensions: true` in tsconfig.json
- `moduleResolution: bundler` for modern import resolution
- Can import `.ts` files directly: `import { Type } from './file.ts'`

## Configuration Files

### tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "lib": ["ES2022", "DOM"],
    "jsx": "react-jsx",
    "jsxImportSource": "preact",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "noEmit": true,
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "allowSyntheticDefaultImports": true,
    "isolatedModules": true
  },
  "include": ["src/**/*", "server.ts", "db.ts", "sri-utils.ts"],
  "exclude": ["node_modules", "dist"]
}
```

Key settings:
- `noEmit: true` - TypeScript won't generate output files
- `allowImportingTsExtensions: true` - Allow `.ts` in imports
- `moduleResolution: bundler` - Modern module resolution
- `isolatedModules: true` - Required for type stripping

### package.json Scripts
```json
"scripts": {
  "dev": "node --experimental-strip-types server.ts",
  "build:ts": "tsdown src/client.ts --format esm -o dist/client",
  "build:typecheck": "tsc --noEmit",
  "typecheck": "tsc --noEmit",
  "build": "npm run build:ts && npm run sri:update",
  "start": "node server.js"
}
```

### ~/.zshrc
```zsh
# Node.js experimental features
export NODE_OPTIONS="--experimental-strip-types"

# Mise (dev tools version manager)
eval "$(/home/exedev/.local/bin/mise activate zsh)"
```

## Usage

### Run TypeScript Directly
```bash
# Development server with native TypeScript
npm run dev

# Or run any TypeScript file
node --experimental-strip-types script.ts
```

### Type Check Your Code
```bash
# Run type checking
npm run build:typecheck

# Or use the shorter alias
npm run typecheck
```

### Import TypeScript Files
```typescript
// You can now import .ts files directly
import { MyType } from './types.ts';
import { MyFunction } from './utils.ts';
```

## Notes

- **No transpilation in dev**: TypeScript types are stripped at runtime
- **Fast startup**: No build step needed for development
- **Type safety**: Full TypeScript type checking available
- **No existing files modified**: All TypeScript source files remain unchanged
- **Production build**: Still uses tsdown for client-side bundling

## Current Type Errors

The type checker currently reports these errors (not fixed per requirements):
1. `db.ts:52` - Type conversion issue with database query results
2. `src/components/guestbook-list.ts:17` - Property initialization issue

These can be fixed later without affecting the runtime behavior.
