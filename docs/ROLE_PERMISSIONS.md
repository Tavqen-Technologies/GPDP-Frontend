# Role & Permission Architecture — GPDP Frontend

## 11 Canonical User Roles

Defined in `src/types/role.types.ts` (`USER_ROLES`) and configured in `src/config/roles.config.ts`:

1. `CITIZEN` (नागरिक) -> `/citizen`
2. `SARPANCH` (सरपंच) -> `/sarpanch`
3. `UP_SARPANCH` (उप-सरपंच) -> `/up-sarpanch`
4. `SACHIV` (सचिव) -> `/sachiv`
5. `SAHAYAK_SACHIV` (सहायक सचिव) -> `/sahayak-sachiv`
6. `PANCH` (पंच) -> `/panch`
7. `KOTWAR` (कोटवार) -> `/kotwar`
8. `MATE` (मेट) -> `/mate`
9. `GRS` (ग्राम रोजगार सहायक) -> `/grs`
10. `BUSINESS_OWNER` (व्यवसाय स्वामी) -> `/business`
11. `TAVQEN_ADMIN` (टैवक़ेन एडमिन) -> `/admin`

## RBAC Principles

- **Deny-by-default:** `hasPermission`, `hasAnyPermission`, `hasAllPermissions`, and `canAccessRoute` in `src/utils/permissions.ts` return `false` for `null`, `undefined`, unknown roles, unknown permissions, or empty permission arrays.
- **UI-only enforcement:** `RoleGuard`, `PermissionGuard`, and `usePermissions()` control navigation and UI visibility only.
- **Backend authority requirement:** Real authorization, record ownership (`complaint:view-own` vs `complaint:view-assigned`), and role assignment must be enforced server-side when backend APIs are introduced.

## Permission Scope & Reference Note

`docs/wireframes/`, `docs/user-flows/`, and `docs/stitch-designs/` contain placeholder `.gitkeep` files in this local workspace and the Google Stitch project link is inaccessible offline. Permission assignments in `src/config/permissions.config.ts`, `ROLE_NAVIGATION_CONFIG` (`src/config/navigation.config.ts`), and `AuthRouteGuard` follow the canonical GPDP role hierarchy conservatively without inventing additional privileges. Full business workflows for Citizen Homepage and Official Dashboards are marked with `isUpcoming: true` until future phases.
