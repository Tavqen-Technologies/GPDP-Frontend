# Frontend Security Review — Phase 02 Citizen Portal

## Controls Verified

1. **Input Rendering & XSS Prevention:** Zero usage of `dangerouslySetInnerHTML`. All user-entered text (complaint titles, descriptions, replies, Gram Sabha suggestions, profile names) renders via React JSX text interpolation.
2. **External Links:** Scheme portal links pass through `isSafeExternalUrl()` (`src/utils/routes.ts`) enforcing `https:` / `http:` protocols and `rel="noopener noreferrer"` with `target="_blank"`. Internal notification redirects pass through `isSafeInternalPath()`.
3. **Browser Storage Hygiene:** `usePreferenceStore` persists ONLY non-sensitive UI preferences (`locale`, `fontSize`, `highContrast`, `reducedMotion`). Zero passwords, OTPs, uploaded photos, or session tokens are written to `localStorage` or `sessionStorage`.
4. **Citizen Record Isolation (Mock Layer):** `complaint.handlers.ts` and `citizen.handlers.ts` (`GET /citizen/search`, `GET /complaints`, `GET /complaints/:id`, `POST /complaints/:id/replies|close|reopen`) scope records to the authenticated citizen identity (`resolveRequestUser`), returning `403 Forbidden` on cross-citizen complaint access.
5. **Sensitive Data Minimization:** Eligibility demonstration explicitly excludes Aadhaar numbers and bank account details. Mobile numbers are displayed via `maskMobile()` (`******3210`).
6. **File & Image Validation:** `ImageUpload` enforces count limits (`maxFiles={3}`), file size limits (`UPLOAD_CONFIG`), and image MIME/extension checks.
7. **Logout & Cache Isolation:** Logout (`ConfirmDialog` -> `useAuthStore.logout()`) clears session state and calls `clearUserQueryCache()` (`QUERY_KEYS.userScoped.all`) while unauthenticated visits to `/citizen/*` redirect to `/login` via `AuthRouteGuard`.

## Controls Requiring Future Backend Enforcement

- Server-side OTP generation, rate-limiting, expiration, and cryptographic verification.
- HttpOnly Secure session cookies / short-lived JWT issuance and server-side RBAC enforcement.
- Server-side ownership checks on complaint queries, mutations, and notification endpoints.
- Server-side file malware scanning, MIME magic-byte verification, and object storage signed URLs.
