# ROLE PERMISSIONS & SECURITY MODEL — GPDP FRONTEND

> **Security Notice:** Frontend permission guards (`AuthRouteGuard`, `SarpanchRouteGuard`, `RoleRouteGuard`, and the Super Admin Permission Matrix) govern UI visibility and routing behavior only. Real authentication, token verification, tenant isolation, ward-level access checks, and record ownership rules **must be enforced server-side in future backend APIs**.

## 1. Deny-by-Default Architecture

- Undefined roles or missing permission flags in `ROLE_PERMISSIONS` (`src/config/permissions.config.ts`) and `isPermissionActiveInAdminMatrix` (`src/features/portals/data/cross-role-mock-db.ts`) evaluate to **`false`** (denied).
- Unauthenticated sessions hitting protected `(portal)` route groups are redirected cleanly to `/{role}?reason=session_expired`.
- Cross-role access attempts (e.g., `CITIZEN` attempting `/sachiv/dashboard`, or `PANCH` attempting `/admin/roles`) redirect cleanly to `/{role}/access-denied` without infinite redirect loops.

## 2. Scope Rules by Role

| Role | Access Scope | Restricted Boundaries |
|---|---|---|
| `CITIZEN` | Own complaints, public notices, public schemes, public local services | Cannot publish notices, modify works, or access staff dashboards |
| `SARPANCH` | Full Gram Panchayat oversight, budget, approvals, complaints, notices | Cannot manage Super Admin permission matrix or system tenant settings |
| `UP_SARPANCH` | Delegated tasks, field inspection visits, Ward issues & doc clarification | Cannot alter TAVQEN platform config |
| `SACHIV` | Administrative notices publishing, Gram Sabha minutes, complaint routing, scheme/business verification | Cannot override Super Admin role permissions |
| `SAHAYAK_SACHIV` | Draft data entry, document uploads, notice drafts, application screening | Draft notices require Sachiv review before public Citizen visibility |
| `PANCH` | Scoped strictly to assigned Ward (`Ward 07` in default demo) complaints, proposals, projects | Filtered out from editing unrelated wards or global admin settings |
| `KOTWAR` | Field notice deliveries, approved Munadi scripts, route plan & daily coverage | Cannot alter official Gram Sabha resolutions or scheme records |
| `GRS` | MGNREGA demand requests, worker verification, Mate allocation & muster approval | Cannot approve citizen business listings |
| `MATE` | Assigned site roster, attendance marking, daily progress & site issues | Submitted attendance awaits GRS verification |
| `BUSINESS_OWNER` | Own business profile, service hours, public availability toggle | Cannot self-verify; requires Sachiv verification for Citizen listing |
| `TAVQEN_ADMIN` | User lifecycle, role permissions matrix, single-village tenant config, module flags, audit logs | Governed via separate `/admin` credential sign-in |
