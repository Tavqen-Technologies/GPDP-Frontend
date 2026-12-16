# Tech Stack — GPDP Frontend

All packages are selected for Next.js App Router + React 19 compatibility, type safety, and maintainability.

| Layer                  | Technology                                      | Purpose                                                         |
| ---------------------- | ----------------------------------------------- | --------------------------------------------------------------- |
| Framework              | Next.js (App Router)                            | Routing, SSR/RSC streaming, bundle optimization                 |
| Language               | TypeScript (Strict Mode)                        | Compile-time type safety (`strict`, `noUncheckedIndexedAccess`) |
| UI System              | Chakra UI v3 + `@emotion/react` + `next-themes` | Accessible, composable design system without Tailwind CSS       |
| Icons                  | Lucide React                                    | Tree-shakable vector icons                                      |
| Server State           | TanStack React Query                            | Caching, deduplication, and SSR dehydration/hydration           |
| Client State           | Zustand                                         | Minimal global client state when necessary                      |
| Forms & Validation     | React Hook Form + `@hookform/resolvers` + Zod   | Schema-first validation and performant uncontrolled forms       |
| Internationalization   | `next-intl`                                     | Hindi-first (`hi`) and English-ready (`en`) i18n                |
| Linting & Formatting   | ESLint (Flat Config) + Prettier                 | Consistent code quality and formatting                          |
| Unit / Component Tests | Vitest + React Testing Library + `jest-dom`     | Fast JSDOM tests for logic and client components                |
| E2E Tests              | Playwright                                      | Full browser verification across routes and SSR                 |
| API Mocking            | Mock Service Worker (MSW)                       | Deterministic mock APIs for tests and frontend-only dev         |

> Exact installed versions are recorded in `package.json` and `package-lock.json`.
