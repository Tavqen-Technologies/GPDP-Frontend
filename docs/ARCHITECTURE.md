# Architecture — GPDP Frontend

## High-Level Pattern

The application uses **Next.js App Router** with a **feature-based modular architecture**.

- **Server Components by Default:** Route segments (`src/app/**`) and non-interactive presentation containers remain React Server Components to minimize JavaScript shipped to low-bandwidth clients.
- **Client Components at Leaves:** `'use client'` is isolated to interactive UI controls, forms, Chakra UI provider boundaries, and TanStack Query / Zustand consumers.

## Directory Responsibilities

| Directory                    | Responsibility                                                                         |
| ---------------------------- | -------------------------------------------------------------------------------------- |
| `src/app/`                   | App Router routes, root layout, loading, error, and not-found boundaries               |
| `src/components/ui/`         | Chakra UI v3 system wrappers (`provider.tsx`, `color-mode.tsx`) and base UI primitives |
| `src/components/common/`     | Reusable domain-agnostic components shared across features                             |
| `src/components/layouts/`    | Page shells and structural layout wrappers (added in later phases)                     |
| `src/components/navigation/` | Navigation bars, drawers, and breadcrumbs (added in later phases)                      |
| `src/components/forms/`      | Reusable RHF + Zod + Chakra form field wrappers                                        |
| `src/components/feedback/`   | Empty states, banners, toast/status feedback components                                |
| `src/features/`              | Isolated domain modules (components, hooks, schemas, services per feature)             |
| `src/theme/`                 | Chakra UI v3 `createSystem` tokens, semantic tokens, and recipes                       |
| `src/providers/`             | Root client provider composition (`ChakraProvider`, `QueryClientProvider`)             |
| `src/hooks/`                 | Shared custom React hooks                                                              |
| `src/services/`              | Future HTTP/API client adapters (no backend implemented yet)                           |
| `src/store/`                 | Minimal client-only global state via Zustand (avoided unless strictly needed)          |
| `src/mocks/`                 | Mock Service Worker (MSW) handlers, browser worker, and Node test server               |
| `src/config/`                | Zod-validated public runtime configuration (`env.ts`)                                  |
| `src/types/`                 | Shared TypeScript types and interfaces                                                 |
| `src/constants/`             | Shared static constants and enums                                                      |
| `src/utils/`                 | Pure utility functions                                                                 |
| `src/i18n/`                  | `next-intl` configuration (`hi` default, `en` ready)                                   |
| `src/lib/`                   | Framework integration helpers (e.g., SSR-safe `getQueryClient`)                        |

## State Management Boundaries

- **Server / Async State:** TanStack React Query (`src/lib/query-client.ts`) with per-request `QueryClient` isolation on the server and singleton cache in the browser.
- **Form State:** React Hook Form + Zod (`@hookform/resolvers`).
- **Ephemeral UI State:** Local React `useState` / `useReducer`.
- **Global Client State:** Zustand (`src/store/`) strictly for minimal cross-cutting client state where React Context/URL state is insufficient.
