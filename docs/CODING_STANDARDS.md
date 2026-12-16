# Coding Standards — GPDP Frontend

## TypeScript

- Strict mode (`strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`).
- Never use `any`; use `unknown` with Zod schemas or explicit narrowing.
- Always import via `@/*` path aliases rather than deep `../../` relative imports.

## Next.js App Router & Chakra UI v3

- Server Components are the default; add `'use client'` only at interactive/Chakra-consuming leaves.
- Use Chakra UI v3 exclusively (`@chakra-ui/react`); never introduce Tailwind CSS, Material UI, or Bootstrap.
- Keep `suppressHydrationWarning` on `<html>` and `skipHydration: true` on persisted client preference stores to avoid hydration mismatches.

## Architecture Hygiene

- Never hardcode routes, role strings, API URLs, or UI copy inside components; import from `src/config/`, `src/types/`, and `messages/*.json`.
- Never call `fetch()` directly in components; use `src/services/api/` and TanStack Query hooks.
- Never use `dangerouslySetInnerHTML`, and never log PII/secrets.
- Run `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`, and `npm run build` before finishing any module.
