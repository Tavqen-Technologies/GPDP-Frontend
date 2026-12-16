# Mock API Architecture — GPDP Frontend

GPDP uses **Mock Service Worker (MSW)** (`src/mocks/`) for deterministic frontend-only development, unit tests, and integration tests.

## Directory Layout

- `src/mocks/data/` — Synthetic non-PII Indian village sample fixtures
- `src/mocks/fixtures/simulation.ts` — Response simulation helpers (`normal`, `delay`, `loading`, `empty`, `network-error`, `unauthorized`)
- `src/mocks/handlers/` — Modular MSW request handlers (`health.handlers.ts` in Phase 02)
- `src/mocks/server.ts` — Node test server for Vitest (`vitest.setup.ts`)
- `src/mocks/browser.ts` — Browser worker for local development
- `src/mocks/index.ts` — `initBrowserMocks()` gated by `NEXT_PUBLIC_ENABLE_MOCKS` and non-production check

## Replacing Mocks with Real Backend APIs

1. Implement real endpoints matching `ApiResponse<T>` / `PaginatedResponse<T>` contracts in `src/services/api/types.ts`.
2. Set `NEXT_PUBLIC_ENABLE_MOCKS="false"` and point `NEXT_PUBLIC_API_BASE_URL` to the backend URL.
3. Keep `src/mocks/server.ts` active for deterministic automated tests.
