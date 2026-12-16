# API Communication Architecture — GPDP Frontend

All HTTP communication uses the centralized native `fetch` wrapper in `src/services/api/`. Direct `fetch()` calls inside UI components are prohibited.

## Structure

- `src/services/api/types.ts` — `ApiResponse<T>`, `PaginatedResponse<T>`, `PaginationParams`, `FilterParams`, `SortParams`, `ApiError`, `RequestOptions`
- `src/services/api/errors.ts` — `AppApiError`, `normalizeHttpError()`, `normalizeUnknownError()`
- `src/services/api/client.ts` — `apiRequest()` with `AbortController` timeout, external `AbortSignal` forwarding, `FormData` upload handling, duplicate mutation submission guard, and future auth hooks (`configureApiAuthHooks`)
- `src/services/api/request.ts` — `apiGet`, `apiPost`, `apiPut`, `apiPatch`, `apiDelete`, `apiUpload`
- `src/services/api/endpoints.ts` — Centralized endpoint path registry

## Reliability & Safety Guarantees

- **Timeouts:** Default `15s` (`45s` for `FormData` uploads) via `API_CONFIG`.
- **Non-idempotent safety:** Mutations (`POST`, `PUT`, `PATCH`, `DELETE`) are never auto-retried, and concurrent identical mutations are blocked with `DUPLICATE_SUBMISSION` (`409`).
- **Normalized HTTP errors:** Covers `400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`, `503`, plus `NETWORK_ERROR`, `TIMEOUT_ERROR`, and `REQUEST_CANCELLED` mapped to localized `errors.api.*` keys.
- **Future Backend Integration:** Replace MSW handlers or disable `NEXT_PUBLIC_ENABLE_MOCKS` and register token/401 callbacks via `configureApiAuthHooks()` without changing feature hooks or UI components.
