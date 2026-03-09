---
description: Start development server and run checks
---

# Dev Workflow

This workflow contains the standard commands used during development for the APTTO system.

## 1. Start Development Server
Starts the Vite development server using `tsx` (with Express SSR).
// turbo
```bash
npm run dev
```

## 2. Type Checking
Runs TypeScript compiler without emitting files to catch errors.
// turbo
```bash
npm run lint
```

## 3. Build for Production
Creates the optimized production build.
// turbo
```bash
npm run build
```
