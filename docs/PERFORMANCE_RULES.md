# Performance Rules — GPDP Frontend

Target constraints: low-bandwidth rural mobile networks, entry-level devices, and capacity planning for ~1,000 concurrent users.

1. **Minimize Client JavaScript:** Default to React Server Components; push `'use client'` to leaf interactive widgets.
2. **Tree-Shaking & Package Optimization:** `experimental.optimizePackageImports: ['@chakra-ui/react']` is enabled in `next.config.ts`. Import icons individually from `lucide-react`.
3. **Conservative Network Retries & Caching:** `QueryClient` defaults to `staleTime: 60s`, `retry: 1`, and `refetchOnWindowFocus: false` to avoid redundant mobile data usage.
4. **Asset Discipline:** Optimize images via `next/image`, prefer SVG icons, and avoid loading large unsubsetted font files or unused third-party scripts.
5. **Code Splitting:** Heavy modals, charts, or multi-step modules introduced in later phases should use `next/dynamic` where appropriate.
6. **Verification Discipline:** Do not claim throughput or concurrency scalability metrics without running empirical load and Lighthouse/Core Web Vitals benchmarks against production builds.
