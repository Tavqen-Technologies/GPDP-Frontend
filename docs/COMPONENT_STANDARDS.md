# Component Standards — GPDP Frontend

1. **No Business Logic or API Calls:** Shared components receive data and translated strings via props or callbacks; parent feature modules handle TanStack Query, Zustand, and routing.
2. **Direct Chakra Primitives First:** Do not wrap Chakra UI primitives (`Box`, `Stack`, `Separator`, `Avatar`, `Spinner`, `Skeleton`) unless enforcing GPDP-specific accessibility, validation, or responsive behavior.
3. **Strict TypeScript:** No `any`; define explicit `.types.ts` interfaces when a component has multiple exported types.
4. **Prevent Duplicate Submissions:** Async action buttons (`AppButton loading`) and `ConfirmDialog` block re-entry while in flight.
5. **Safe Rendering & Privacy:** Never use `dangerouslySetInnerHTML`, never store selected files in `localStorage`, and never log mobile numbers, OTPs, or uploaded filenames in production.
6. **Clean Cleanup:** `ImageUpload` revokes temporary `blob:` object URLs on item removal and unmount.
7. **Single Source of Truth:** Use `Pagination` (`src/components/data-display/pagination/`) everywhere rather than duplicating pagination controls.
