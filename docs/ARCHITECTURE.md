# Architecture — GPDP Frontend

## Overview

GPDP uses **Next.js App Router** with a **feature-based modular architecture** designed for incremental module delivery across 11 user roles and ~110 workflows.

## Layered Dependency Direction

To prevent circular dependencies, imports flow strictly downward:

1. `src/types/` & `src/schemas/` — Shared TypeScript types and Zod validation schemas (no dependencies on config, store, or services).
2. `src/config/` — Centralized application, route, role, permission, API, query, feature flag, upload, and SEO configuration.
3. `src/utils/` — Pure formatting, validation, route-safety, and RBAC evaluation utilities.
4. `src/lib/` & `src/services/` — Error normalization, TanStack Query key/client lifecycle, and Fetch API client layer.
5. `src/store/` & `src/hooks/` — Minimal Zustand stores (`auth`, `ui`, `preference`) and React hooks.
6. `src/components/` & `src/features/` — Reusable UI primitives/guards and isolated domain feature modules.
7. `src/app/` — Next.js App Router segments and page composition.

## Data Flow

1. Server Components in `src/app/` load translations (`next-intl/server`) and compose layouts/pages.
2. Client leaves invoke feature hooks using TanStack Query (`src/lib/query-keys.ts`) and `src/services/api/`.
3. In frontend-only development/testing, MSW (`src/mocks/`) intercepts `fetch` calls transparently without changing UI or service code.
4. UI-level visibility uses `RoleGuard`, `PermissionGuard`, and `usePermissions()` backed by `src/config/roles.config.ts` and `src/config/permissions.config.ts`.

## Multi-Village Readiness

`APP_CONFIG.activeVillage` models a single active village (`DEFAULT_VILLAGE`) while keeping `villageId` on user profiles and query keys so future multi-village tenancy can be introduced without rewriting feature contracts.

## Rules for Adding New Modules

1. Create a dedicated folder under `src/features/<module-name>/` with local `components/`, `hooks/`, `schemas/`, and `services/`.
2. Add routes to `src/config/routes.config.ts`, query keys to `src/lib/query-keys.ts`, and endpoints to `src/services/api/endpoints.ts`.
3. Externalize all copy in `messages/hi.json` and `messages/en.json`.
4. Add unit and integration tests under `tests/unit/` and `tests/integration/`.
