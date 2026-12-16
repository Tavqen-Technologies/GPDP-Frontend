# Mock API Architecture — GPDP Frontend

GPDP uses **Mock Service Worker (MSW)** (`src/mocks/`) for deterministic frontend-only development, unit tests, and integration tests.

## Directory Layout

- `src/mocks/data/mock-db.ts` — Shared resettable synthetic dataset (`Demo Gram Panchayat`, District `Balaghat`, State `Madhya Pradesh`, `15` Wards, `4250` Population, `840` Families), demo accounts for all 11 roles, and demo official invitations (`resetMockDb()`).
- `src/mocks/data/village.data.ts` — Core village context and citizen fixture exports.
- `src/mocks/fixtures/simulation.ts` — Simulation query modes (`normal`, `delay`, `loading`, `empty`, `network-error`, `unauthorized`, `forbidden`, `not-found`, `validation-error`).
- `src/mocks/utils/mock-helpers.ts` — Shared `apiPattern()`, pagination/search/sorting/filtering (`applyListQuery()`), and response envelope helpers.
- `src/mocks/handlers/` — Modular handlers: `auth`, `citizen`, `complaint`, `notice`, `scheme`, `gram-sabha`, `member`, `project`, `service`, `notification`, `profile`, `health`.
- `src/mocks/MockProvider.tsx` — Client initialization gate inside `AppProviders` ensuring `worker.start()` completes before mock-dependent queries execute (`public/mockServiceWorker.js`).

## Implemented Endpoints (`src/services/api/endpoints.ts`)

- **Auth:** `POST /auth/send-otp`, `POST /auth/verify-otp`, `POST /auth/complete-profile`, `POST /auth/verify-invitation`, `POST /auth/admin-login`, `POST /auth/logout`, `GET /auth/me`
- **Citizen & Village:** `GET /citizen/dashboard`, `GET /village`, `GET /members`
- **Complaints:** `GET/POST /complaints`, `GET /complaints/:id`, `POST /complaints/:id/replies`, `POST /complaints/:id/reopen`, `POST /complaints/:id/close`
- **Public Content:** `GET /notices`, `/notices/:id`, `/schemes`, `/schemes/:id`, `/meetings`, `/meetings/:id`, `POST /meetings/:id/suggestions`, `/projects`, `/projects/:id`, `/services`, `/services/:id`
- **User Scoped:** `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`, `GET/PATCH /profile`

## Security & Identity Isolation

- Citizen complaint and notification endpoints enforce user identity via active session or `x-mock-user-id` (cross-citizen access returns `403 Forbidden`).
- No OTPs, passwords, uploaded documents, or session tokens are stored in `localStorage` or `sessionStorage`.

## Replacing Mocks with Real Backend APIs

1. Implement real endpoints matching `ApiResponse<T>` / `PaginatedResponse<T>` contracts in `src/services/api/types.ts`.
2. Set `NEXT_PUBLIC_ENABLE_MOCKS="false"` and point `NEXT_PUBLIC_API_BASE_URL` to the backend URL.
3. Keep `src/mocks/server.ts` active for deterministic automated tests.
