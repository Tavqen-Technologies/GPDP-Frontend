# MASTER DEVELOPMENT TRACKER — GPDP (Gram Panchayat Digital Platform)

**Organization:** TAVQEN Technologies  
**Frontend Stack:** Next.js App Router, TypeScript (strict), Chakra UI v3 (pure-white, saffron-brown, and navy portal theme), Lucide React, TanStack Query, Zustand, React Hook Form, Zod, next-intl (Hindi-first & English), MSW, Vitest, Playwright.
**Scope:** Frontend-only with stateful synthetic MSW mocks (Single-village Kirnapur baseline, multi-village architecture ready).

---

## 1. Role Portals Summary (11 Roles / 110 Feature Flows)

| #   | Role                      | Enum ID          | Login Route       | Dashboard Route             | Feature Flows | Implementation Status |
| --- | ------------------------- | ---------------- | ----------------- | --------------------------- | ------------- | --------------------- |
| 01  | Citizen                   | `CITIZEN`        | `/login`          | `/`                         | C01–C10       | Completed & Verified  |
| 02  | Sarpanch                  | `SARPANCH`       | `/sarpanch`       | `/sarpanch/dashboard`       | S01–S10       | Completed & Verified  |
| 03  | Up-Sarpanch               | `UP_SARPANCH`    | `/up-sarpanch`    | `/up-sarpanch/dashboard`    | US01–US10     | Completed             |
| 04  | Sachiv                    | `SACHIV`         | `/sachiv`         | `/sachiv/dashboard`         | SC01–SC10     | Completed             |
| 05  | Sahayak Sachiv            | `SAHAYAK_SACHIV` | `/sahayak-sachiv` | `/sahayak-sachiv/dashboard` | SS01–SS10     | Completed             |
| 06  | Ward Panch                | `PANCH`          | `/panch`          | `/panch/dashboard`          | P01–P10       | Completed             |
| 07  | Kotwar                    | `KOTWAR`         | `/kotwar`         | `/kotwar/dashboard`         | K01–K10       | Completed             |
| 08  | MGNREGA Mate              | `MATE`           | `/mate`           | `/mate/dashboard`           | M01–M10       | Completed             |
| 09  | Gram Rojgar Sahayak (GRS) | `GRS`            | `/grs`            | `/grs/dashboard`            | G01–G10       | Completed             |
| 10  | Local Business Owner      | `BUSINESS_OWNER` | `/business`       | `/business/dashboard`       | B01–B10       | Completed             |
| 11  | TAVQEN Super Admin        | `TAVQEN_ADMIN`   | `/admin`          | `/admin/dashboard`          | A01–A10       | Completed             |

---

## 2. Detailed Feature Flow Matrix (Remaining 9 Portals: 90 Flows)

### Up-Sarpanch (US01–US10)

- **US01** Delegated Tasks -> `/up-sarpanch/tasks` & `/up-sarpanch/tasks/[id]` (Done)
- **US02** Project Site Visits -> `/up-sarpanch/visits` & `/up-sarpanch/visits/[id]` (Done)
- **US03** Ward Issues Coordination -> `/up-sarpanch/ward-issues` & `[id]` (Done)
- **US04** Gram Sabha Review -> `/up-sarpanch/gram-sabha` & `[id]` (Done)
- **US05** Document Review & Clarification -> `/up-sarpanch/documents` & `[id]` (Done)
- **US06** Staff Follow-Up & Reminders -> `/up-sarpanch/follow-ups` & `[id]` (Done)
- **US07** Role Alerts & Notifications -> `/up-sarpanch/notifications` (Done)
- **US08** Weekly Field Reports & CSV -> `/up-sarpanch/reports` & `[id]` (Done)
- **US09** Profile & Settings -> `/up-sarpanch/profile`, `/up-sarpanch/settings` (Done)
- **US10** Invitation + OTP Authentication -> `/up-sarpanch`, `verify-otp`, `pending-verification`, `access-denied`, `select-role` (Done)

### Sachiv (SC01–SC10)

- **SC01** Digital Notices Publishing -> `/sachiv/notices` & `[id]` (Syncs to Citizen `/notices` & Kotwar `/kotwar/deliveries`) (Done)
- **SC02** Gram Sabha Scheduling & Minutes -> `/sachiv/gram-sabha` & `[id]` (Done)
- **SC03** Citizen Complaint Routing & Resolution -> `/sachiv/complaints` & `[id]` (Syncs to Citizen `/complaints` & Sarpanch) (Done)
- **SC04** Citizen Record Verification -> `/sachiv/citizens` & `[id]` (Done)
- **SC05** Development Projects & Milestones -> `/sachiv/projects` & `[id]` (Done)
- **SC06** Government Schemes Management -> `/sachiv/schemes` & `[id]` (Done)
- **SC07** Local Service / Business Directory Approval -> `/sachiv/services` & `[id]` (Syncs to Citizen `/local-services`) (Done)
- **SC08** Monthly Administrative Reports & CSV -> `/sachiv/reports` & `[id]` (Done)
- **SC09** Profile, Notifications & Settings -> `/sachiv/profile`, `/sachiv/notifications`, `/sachiv/settings` (Done)
- **SC10** Invitation + OTP Authentication -> `/sachiv/*` auth suite (Done)

### Sahayak Sachiv (SS01–SS10)

- **SS01** Household Data Entry + Duplicate Check -> `/sahayak-sachiv/data-entry` & `[id]` (Done)
- **SS02** Scheme Application Screening -> `/sahayak-sachiv/applications` & `[id]` (Done)
- **SS03** Document Upload & Preview -> `/sahayak-sachiv/documents` & `[id]` (Done)
- **SS04** Draft Notice Preparation -> `/sahayak-sachiv/notices` & `[id]` (Notifies Sachiv) (Done)
- **SS05** Gram Sabha Meeting Support -> `/sahayak-sachiv/meetings` & `[id]` (Done)
- **SS06** Project Progress Figures & Photos -> `/sahayak-sachiv/projects` & `[id]` (Done)
- **SS07** Revision Queue with Old vs New Diff -> `/sahayak-sachiv/revisions` & `[id]` (Done)
- **SS08** Daily Work Summary & CSV -> `/sahayak-sachiv/summary` & `[id]` (Done)
- **SS09** Profile, Notifications & Settings -> `/sahayak-sachiv/profile`, `/sachiv/notifications`, `/sahayak-sachiv/settings` (Done)
- **SS10** Invitation + OTP Authentication -> `/sahayak-sachiv/*` auth suite (Done)

### Ward Panch (P01–P10 — Ward 07 Scoped)

- **P01** Ward Overview -> `/panch/ward` & `[id]` (Done)
- **P02** Ward-Scoped Citizen Complaints -> `/panch/complaints` & `[id]` (Done)
- **P03** Ward Development Proposals -> `/panch/proposals` & `[id]` (Syncs to Sarpanch Approvals) (Done)
- **P04** Gram Sabha Ward Participation -> `/panch/gram-sabha` & `[id]` (Done)
- **P05** Local Project Discrepancy Monitoring -> `/panch/projects` & `[id]` (Done)
- **P06** Published Notice Outreach Log -> `/panch/notices` & `[id]` (Done)
- **P07** Assigned Ward Tasks -> `/panch/tasks` & `[id]` (Done)
- **P08** Mechanic / Field Follow-Up -> `/panch/follow-ups` & `[id]` (Done)
- **P09** Profile, Notifications & Settings -> `/panch/profile`, `/panch/notifications`, `/panch/settings` (Done)
- **P10** Invitation + OTP Authentication -> `/panch/*` auth suite (Done)

### Kotwar (K01–K10 — Field Delivery)

- **K01** Priority Field Assignments -> `/kotwar/assignments` & `[id]` (Done)
- **K02** Notice Doorstep Delivery -> `/kotwar/deliveries` & `[id]` (Done)
- **K03** Public Announcements (Munadi) -> `/kotwar/announcements` & `[id]` (Done)
- **K04** Meeting Turnout Reminders -> `/kotwar/reminders` & `[id]` (Done)
- **K05** Offline-Ready Delivery Route Planner -> `/kotwar/routes` (Reorder & Stop Completion) (Done)
- **K06** Delivery Photo Evidence -> `/kotwar/evidence` & `[id]` (Done)
- **K07** Missed Visits Revisit Queue -> `/kotwar/missed-visits` & `[id]` (Done)
- **K08** Daily Coverage Report -> `/kotwar/reports` & `[id]` (Notifies Sachiv) (Done)
- **K09** Profile, Notifications & Settings -> `/kotwar/profile`, `/kotwar/notifications`, `/kotwar/settings` (Done)
- **K10** Invitation + OTP Authentication -> `/kotwar/*` auth suite (Done)

### Mate & GRS (M01–M10 & G01–G10 — Connected MGNREGA Workflow)

- **M01 / G03** Work Allocation <-> Mate Assignment (`/grs/allocation` -> `/mate/assignments`) (Done)
- **M02 / G02** Worker Roster & Records (`/mate/workers`, `/grs/workers/[id]`) (Done)
- **M03 / G04** Interactive Attendance Sheet & GRS Verify/Return (`/mate/attendance` <-> `/grs/attendance`) (Done)
- **M04 / G05** Site Work Progress (`/mate/progress` -> `/grs/progress`) (Done)
- **M05 / G06** Site Evidence & Issues (`/mate/evidence`, `/mate/issues` <-> `/grs/issues`) (Done)
- **M07 / G07** Correction Resubmit Loop (`/grs/corrections` <-> `/mate/corrections`) (Done)
- **M08 / G08** Mate Summary & GRS Muster CSV Export (`/mate/summary`, `/grs/reports`) (Done)
- **G01** Employment Demand Requests (`/grs/requests`) (Done)
- **M09-10 / G09-10** Profile, Settings & Invitation OTP Auth (Done)

### Local Business Owner (B01–B10)

- **B01** Business Registration (`/business/register` -> Sachiv queue) (Done)
- **B02** Service Listings (`/business/listings/[id]`) (Done)
- **B03** Working Hours & Holidays (`/business/hours`) (Done)
- **B04** Verification Status (`/business/verification`) (Done)
- **B05** Public Directory Preview (`/business/public-profile`) (Done)
- **B06** Service & Rate Updates (`/business/updates`) (Done)
- **B07** Alerts from Sachiv (`/business/notifications`) (Done)
- **B08** Live Availability Toggle (`/business/availability` -> syncs Citizen `/local-services`) (Done)
- **B09–B10** Profile, Settings & Mobile+OTP Auth (`/business`) (Done)

### TAVQEN Super Admin (A01–A10)

- **A01** User Account Directory & Enable/Disable (`/admin/users`, `/admin/accounts`) (Done)
- **A02** 11-Role Deny-by-Default Permission Matrix (`/admin/roles`) (Done)
- **A03** Single-Village Configuration & Multi-Village Structure (`/admin/villages`, `/admin/village-settings`) (Done)
- **A04** Feature Module Flag Control (`/admin/modules`) (Done)
- **A05** Notification Templates (`/admin/notifications`) (Done)
- **A06** Support Ticket Queue (`/admin/support`, `/admin/tickets`) (Done)
- **A07** Exportable Security Audit Logs (`/admin/audit-logs`) (Done)
- **A08** Stale Access Review (`/admin/access-review`) (Done)
- **A09–A10** Profile, Settings & Admin Sign-In (`/admin`) (Done)

### Development-Only Hub

- **`/demo`** All 11 Roles Selector Portal (Automatically disabled when `environment.isProduction === true`) (Done)

---

## 3. MSW API Fixes (Completed) & Portal UI Redesign (In Progress)

- **MSW v3 RegExp Parameter Resolution Fix**:
  - Updated `src/mocks/utils/mock-helpers.ts` (`getRouteParam`, `getParamId`) to extract positional RegExp capture groups alongside named params, resolving all 404 errors across `/api/v1/portals/:roleSlug/*` and `:id` endpoints in `src/mocks/handlers/portals.handlers.ts`, `sarpanch.handlers.ts`, and `member.handlers.ts`.
  - Enabled explicit root `scope: '/'` worker registration in `src/mocks/index.ts` and `MockProvider.tsx`, plus mock initialization support for preview/Vercel deployments when `NEXT_PUBLIC_ENABLE_MOCKS === 'true'`.
  - Configured `shouldRetryQuery` in `src/lib/query-client.ts` to skip retry loops on permanent non-retryable 404 responses.
- **Infinite Skeleton & Query Gating Fix**:
  - Gated all role portal and Sarpanch module/dashboard queries with `useMocksReady()` and ensured error states (`<ErrorState onRetry={...} />`) render immediately instead of permanent skeletons.
- **Human-designed government portal visual system (in progress)**:
  - Establishing white surfaces, saffron-brown primary actions, navy identity/navigation, restrained shadows, and muted semantic status colors in `src/theme/`.
  - First batch updates the shared citizen masthead/navigation, footer, and homepage hero; remaining citizen feature pages and role/auth/admin portals are staged for subsequent batches.
  - Second batch updates the citizen notices list/detail headers to use minimal line icons instead of cartoon illustrations and aligns category-filter chips with shared saffron/border tokens; filtering and route logic remain unchanged.
  - Preserve route behavior, content, API calls, forms, and state logic while updating presentation. Prefer approved documentary photos or clearly labeled neutral placeholders and Lucide line icons; do not fabricate official marks.
