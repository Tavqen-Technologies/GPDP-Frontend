# CROSS-ROLE CONNECTED WORKFLOWS — GPDP FRONTEND

All 11 portals communicate through unified MSW handlers (`/api/v1/portals/*`, `/api/v1/sarpanch/*`, and Citizen endpoints) backed by shared state in `src/mocks/data/mock-db.ts`, `src/features/sarpanch/data/sarpanch-mock-db.ts`, and `src/features/portals/data/cross-role-mock-db.ts`.

## 1. Citizen Grievance Redressal Flow
- **Citizen (`/complaints/new`)** submits complaint -> stored in `mock-db.complaints`.
- **Sachiv (`/sachiv/complaints`)** sees the exact Citizen complaint live, assigns it to Ward Panch or Field Staff, or resolves it (`UPDATE_RECORD`) -> appends to Citizen complaint timeline & triggers Citizen notification.
- **Ward Panch (`/panch/complaints`)** sees Ward 07 complaints and logs field observations.
- **Sarpanch (`/sarpanch/complaints`)** tracks SLA compliance and resolution status.

## 2. Notice & Public Announcement Flow
- **Sahayak Sachiv (`/sahayak-sachiv/notices`)** creates draft notice -> triggers notification for Sachiv (`/sachiv/notifications`).
- **Sachiv (`/sachiv/notices`)** publishes notice (`PUBLISHED`) -> syncs directly to **Citizen (`/notices`)** public board AND notifies **Kotwar (`/kotwar/deliveries`)** to execute doorstep distribution & route coverage.
- **Kotwar (`/kotwar/routes`, `/kotwar/reports`)** tracks route stops and submits coverage back to Sachiv.

## 3. Gram Sabha Governance Flow
- **Ward Panch (`/panch/proposals`)** creates ward development proposal -> syncs directly into **Sarpanch (`/sarpanch/approvals`)** queue AND notifies Sachiv (`/sachiv/gram-sabha`).
- **Citizen (`/gram-sabha/[id]/suggestion`)** & **Up-Sarpanch (`/up-sarpanch/gram-sabha`)** review proposals ahead of Gram Sabha meetings.

## 4. Development Works & Field Oversight Flow
- **Sachiv (`/sachiv/projects`)** updates project milestones.
- **Up-Sarpanch (`/up-sarpanch/visits`)** & **Panch (`/panch/projects`)** log site inspection remarks -> appended to Sarpanch `/sarpanch/projects` remarks timeline.

## 5. MGNREGA Employment & Attendance Flow (GRS <-> Mate)
- **GRS (`/grs/allocation`)** creates work allocation -> pushes assignment into **Mate (`/mate/assignments`)** and notifies Mate.
- **Mate (`/mate/attendance`)** toggles Present/Absent & submits Muster #44 attendance -> notifies **GRS (`/grs/attendance`)**.
- **GRS (`/grs/attendance`)** verifies or returns row with remark -> notifies **Mate (`/mate/corrections`)** -> Mate corrects & resubmits -> GRS verifies & exports Muster CSV (`/grs/reports`).

## 6. Local Business Directory Flow
- **Business Owner (`/business/register` or `/business/listings`)** submits listing -> enters Citizen `localServices` with `PENDING_VERIFICATION` & queues in **Sachiv (`/sachiv/services`)**.
- **Sachiv (`/sachiv/services`)** approves or returns -> approved listing activates in **Citizen (`/local-services`)** & notifies Business Owner.
- **Business Owner (`/business/availability`)** toggles live availability -> immediately updates `isAvailable` in Citizen Local Services.

## 7. Platform Governance & Security Flow
- **TAVQEN Super Admin (`/admin/users`, `/admin/roles`, `/admin/modules`)** toggles accounts, role permission checkboxes, or module visibility flags -> live checked by `RoleRouteGuard` and appended to exportable **Audit Logs (`/admin/audit-logs`)**.
