# Routing Architecture — GPDP Frontend

All routes are defined centrally in `src/config/routes.config.ts` (`ROUTES`) and guarded by helper functions in `src/utils/routes.ts` and `src/utils/permissions.ts`. Never hardcode route strings inside components.

## Planned App Router Structure

### Public & Authentication Routes (`(auth)` Route Group)

- `/` — Root entry (currently temporary Phase 01 setup verification page)
- `/login` — Mobile/OTP entry
- `/verify-otp` — OTP verification
- `/complete-profile` — First-time profile completion
- `/invitation` — Role invitation acceptance
- `/access-pending` — Pending administrative approval
- `/unauthorized` — Access denied fallback

### Citizen Routes (`/citizen`)

All 17 citizen routes are strongly typed under `ROUTES.CITIZEN`:

- `/citizen` (`ROUTES.CITIZEN.ROOT`)
- `/citizen/complaints` (`ROUTES.CITIZEN.COMPLAINTS`)
- `/citizen/complaints/new` (`ROUTES.CITIZEN.COMPLAINT_NEW`)
- `/citizen/complaints/[id]` (`ROUTES.CITIZEN.COMPLAINT_DETAIL(id)`)
- `/citizen/notices` (`ROUTES.CITIZEN.NOTICES`)
- `/citizen/notices/[id]` (`ROUTES.CITIZEN.NOTICE_DETAIL(id)`)
- `/citizen/gram-sabha` (`ROUTES.CITIZEN.GRAM_SABHA`)
- `/citizen/gram-sabha/[id]` (`ROUTES.CITIZEN.GRAM_SABHA_DETAIL(id)`)
- `/citizen/schemes` (`ROUTES.CITIZEN.SCHEMES`)
- `/citizen/schemes/[id]` (`ROUTES.CITIZEN.SCHEME_DETAIL(id)`)
- `/citizen/projects` (`ROUTES.CITIZEN.PROJECTS`)
- `/citizen/projects/[id]` (`ROUTES.CITIZEN.PROJECT_DETAIL(id)`)
- `/citizen/local-services` (`ROUTES.CITIZEN.LOCAL_SERVICES`)
- `/citizen/members` (`ROUTES.CITIZEN.MEMBERS`)
- `/citizen/village-profile` (`ROUTES.CITIZEN.VILLAGE_PROFILE`)
- `/citizen/notifications` (`ROUTES.CITIZEN.NOTIFICATIONS`)
- `/citizen/profile` (`ROUTES.CITIZEN.PROFILE`)

### Planned Role Base Routes

- `/sarpanch` — Sarpanch workspace (approvals, notices, complaints, meetings, works, reports)
- `/up-sarpanch` — Up-Sarpanch oversight workspace
- `/sachiv` — Sachiv administrative workspace (operations, users, notices, works, schemes, reports)
- `/sahayak-sachiv` — Sahayak Sachiv operational entry workspace
- `/panch` — Panch ward-level workspace
- `/kotwar` — Kotwar field & resolution workspace
- `/mate` — Mate worksite & attendance workspace
- `/grs` — Gram Rozgar Sahayak workspace (employment schemes, works, attendance verification)
- `/business` — Business Owner registration & local service listing workspace
- `/admin` — TAVQEN Admin governance, roles, and platform settings workspace

> Note: Feature route folders are created incrementally as each module phase is implemented.
