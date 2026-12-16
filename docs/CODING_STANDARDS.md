# Coding Standards — GPDP Frontend

## TypeScript

- Strict mode is enforced (`strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`).
- Avoid `any`; use `unknown` with Zod validation or proper narrowing.
- Use `@/*` path aliases for imports across `src/` rather than deep relative paths.

## React & Next.js App Router

- Keep components as **Server Components** by default. Add `'use client'` only at the lowest component boundary requiring hooks, browser APIs, or event handlers.
- Do not mix heavy server-only modules into client components.
- Prevent hydration mismatches: never branch initial render on `window`, `Date.now()`, or `Math.random()` without `ClientOnly` or `useEffect`.
- Keep `<html>` equipped with `suppressHydrationWarning` for `next-themes` / Chakra UI v3 color-mode initialization.

## Styling & UI

- Use Chakra UI v3 components, style props, and theme tokens exclusively.
- **Do not** install or use Tailwind CSS or any secondary UI framework.
- Keep global CSS (`src/app/globals.css`) minimal (font smoothing, box-sizing, accessible focus defaults).

## Internationalization

- Never hardcode Hindi or English UI copy inside components; place all strings in `messages/hi.json` and `messages/en.json` with matching keys.

## Code Hygiene & Quality

- Run `npm run typecheck`, `npm run lint`, `npm run format:check`, and `npm test` before completing any module.
- Avoid premature abstractions and unused dependencies.
