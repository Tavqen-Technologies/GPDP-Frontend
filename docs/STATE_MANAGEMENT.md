# State Management Architecture — GPDP Frontend

## State Classification

| State Type                   | Solution                  | Location                                           | Persistence                                                       |
| ---------------------------- | ------------------------- | -------------------------------------------------- | ----------------------------------------------------------------- |
| Server / Async State         | TanStack React Query      | `src/lib/query-client.ts`, `src/lib/query-keys.ts` | In-memory browser cache (fresh per SSR request)                   |
| Auth Session (Mock)          | Zustand                   | `src/store/auth.store.ts`                          | Memory only (never `localStorage`)                                |
| Global UI Overlays           | Zustand                   | `src/store/ui.store.ts`                            | Memory only                                                       |
| Non-Sensitive UI Preferences | Zustand + `persist`       | `src/store/preference.store.ts`                    | `localStorage` (`gpdp-ui-preferences`) with `skipHydration: true` |
| Form State                   | React Hook Form + Zod     | Feature modules & `src/schemas/`                   | Ephemeral component state                                         |
| Local Component State        | `useState` / `useReducer` | Individual components                              | Ephemeral                                                         |

## Rules & Safeguards

- **Use selectors:** Consume stores via exported granular hooks (`useAuthUser`, `useActiveRole`, `useAuthActions`) in `src/store/index.ts` to prevent unnecessary re-renders.
- **SSR isolation:** `getQueryClient()` creates a new `QueryClient` on every server request (`isServer`) to prevent cross-user data leakage.
- **Hydration safety:** `usePreferenceStore` uses `skipHydration: true` and a safe `noopStorage` fallback on the server so SSR and initial client renders match.
- **Logout cleanup:** `useAuthStore.getState().logout()` and `clearSession()` invoke `clearUserQueryCache()` to purge `QUERY_KEYS.userScoped.all` entries while keeping shared public caches intact.
