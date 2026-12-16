# Performance Rules — GPDP Frontend

## Target Budgets (Future Production Benchmarks)

- Lighthouse Performance: **90+**
- Lighthouse Accessibility: **95+**
- LCP: **<= 2.5s**
- INP: **<= 200ms**
- CLS: **<= 0.1**
- Concurrency target: **1,000 concurrent users**

> **Important:** Concurrency and runtime performance metrics depend on production deployment infrastructure, CDN caching, and backend throughput. Do not claim 1,000-user scalability until verified by end-to-end load testing against deployed environments.

## Implemented Architectural Foundations

1. **Minimal Client JavaScript:** Server Components remain default; `'use client'` is isolated to provider/guard/interactive boundaries.
2. **Package & Asset Optimization:** `experimental.optimizePackageImports: ['@chakra-ui/react']` in `next.config.ts`, tree-shakable `lucide-react` icons, and system Devanagari font stack avoiding blocking webfont downloads on 2G/3G connections.
3. **Request Deduplication & Tiered Caching:** `QUERY_CONFIG` (`src/config/query.config.ts`) assigns longer `staleTime` to public notices (`5m`), schemes (`15m`), and village statistics (`10m`), and disables `refetchOnWindowFocus` and aggressive background polling.
4. **Pagination & Debounced Search:** `APP_CONFIG.defaultPaginationSize` (`10`) and `useDebounce()` (`src/hooks/use-debounce.ts`) prevent oversized payloads and chatty search requests.
5. **Upload Limits:** `UPLOAD_CONFIG` caps uploads at `5 MB` and `3` files per submission for low-bandwidth mobile devices.
