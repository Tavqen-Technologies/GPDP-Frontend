# Security Rules — GPDP Frontend

1. **No Secrets in Client Bundles:** Only `NEXT_PUBLIC_*` environment variables may be read in client-accessible code (`src/config/env.ts`). Never commit `.env` or `.env*.local` files; update `.env.example` with safe placeholders only.
2. **Validate All External Inputs:** Use Zod schemas at form boundaries, URL search parameter parsing, and future API response boundaries.
3. **Prevent Cross-Request Data Leakage (SSR):** Never share a module-level `QueryClient` or user-specific Zustand store singleton across server requests. Always use `getQueryClient()` (`isServer` check).
4. **Safe Rendering:** Never use `dangerouslySetInnerHTML` with untrusted content.
5. **Security Headers & Fingerprinting:** `poweredByHeader: false` is enabled in `next.config.ts`. Additional CSP and security headers will be configured alongside deployment/auth integration phases.
6. **Frontend-Only Guardrails:** Do not hardcode credentials, mock tokens as production auth, or bypass future role-based access checks on the server.
