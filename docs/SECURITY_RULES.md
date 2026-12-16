# Security Rules — GPDP Frontend

## Implemented Frontend Safeguards (Phase 02)

1. **Strict TypeScript & Input Validation:** `tsconfig.json` enforces `strict`, `noUncheckedIndexedAccess`, and `noImplicitOverride`. Shared Zod schemas live in `src/schemas/`.
2. **Environment Variable Isolation:** `src/config/environment.ts` validates only `NEXT_PUBLIC_*` keys via Zod; secrets are never read or bundled on the client.
3. **Safe Navigation & External URLs:** `isSafeInternalPath()`, `sanitizeRedirectPath()`, and `isSafeExternalUrl()` in `src/utils/routes.ts` block open redirects (`//`, `https://`) and `javascript:` / `data:` URLs.
4. **File Upload Guardrails:** `UPLOAD_CONFIG` (`src/config/upload.config.ts`) and `validateFile()` (`src/utils/validate-file.ts`) restrict uploads to 5 MB and safe image/PDF MIME types and extensions.
5. **No Sensitive Data in Browser Storage or Logs:** `auth.store.ts` keeps mock sessions in memory only. `logSafeError()` and `sanitizeDiagnosticData()` (`src/lib/errors.ts`) run in development only and redact `password`, `otp`, `pin`, `token`, `secret`, `authorization`, `cookie`, `aadhaar`, and `mobile` fields.
6. **HTTP Security Headers:** `next.config.ts` disables `X-Powered-By` (`poweredByHeader: false`) and configures `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Cross-Origin-Opener-Policy`.
7. **CSP Compatibility Note:** Strict `Content-Security-Policy` is deferred until nonce-based middleware is wired, because Chakra UI v3 / Emotion runtime styles and `next-themes` initialization script require per-request nonces rather than unsafe static rules.
8. **XSS & SSR Isolation:** `dangerouslySetInnerHTML` is disallowed, and `getQueryClient()` creates a fresh instance per SSR request.

## Future Backend Security Requirements (Out of Scope in Frontend Phases)

- Server-side JWT/session validation using `HttpOnly`, `Secure`, `SameSite` cookies.
- Server-side RBAC and record ownership verification on every API route.
- Rate limiting on OTP, login, and complaint submission endpoints.
- Server-side antivirus/magic-byte validation for uploaded attachments.
