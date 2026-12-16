# Application Layouts — GPDP Frontend

All GPDP user roles share four centralized responsive layout shells under `src/components/layouts/` built with Chakra UI v3 semantic tokens and Module 05 accessibility controls.

## Layout Systems

1. **AuthLayout (`src/components/layouts/auth-layout/AuthLayout.tsx`)**
   - Used by `(auth)` routes (`/login`, `/admin-login`, `/verify-otp`, `/complete-profile`, `/invitation`, `/access-pending`) and session error pages (`/unauthorized`, `/access-denied`, `/session-expired`).
   - Includes `SkipToContent`, GPDP branding, active Gram Panchayat badge (`Demo Gram Panchayat • Balaghat`), `LanguageSwitcher`, centered accessible form card container (`maxW="520px"`), and help/privacy/demo disclaimer footer.

2. **CitizenLayout (`src/components/layouts/citizen-layout/CitizenLayout.tsx`)**
   - Desktop utility top bar: Village/District/State indicator, `FontSizeControl` (`अ-`, `अ`, `अ+`), `ReadAloudButton`, `LanguageSwitcher`.
   - Main sticky header: GPDP branding, localized tagline (`नागरिक सेवा एवं पारदर्शिता पोर्टल`), primary navigation links (`होम`, `सूचनाएं`, `ग्राम सभा`, `योजनाएं`, `पंचायत सदस्य`), `NotificationBellButton`, and `ProfileMenu` with `ConfirmDialog` logout.
   - Mobile header & bottom bar + accessible left `AppDrawer` (`FontSizeControl`, `ReadAloudButton`, and complete Citizen navigation).
   - Footer: Village summary, important links/FAQ/Privacy, demo disclaimer, and configurable `DEMO_EMERGENCY_CONTACTS`.

3. **OfficialDashboardLayout (`src/components/layouts/official-layout/OfficialDashboardLayout.tsx`)**
   - Single reusable shell built over `DashboardShell` for 9 roles: `SARPANCH`, `UP_SARPANCH`, `SACHIV`, `SAHAYAK_SACHIV`, `PANCH`, `KOTWAR`, `MATE`, `GRS`, `BUSINESS_OWNER`.
   - Collapsible desktop sidebar (`useUiStore`: `isSidebarOpen`), mobile drawer (`isMobileNavOpen`), config-driven menu filtering (`getAllowedNavigation(role)`), `Breadcrumb` (`getBreadcrumbsForPath`), `AccessibilityToolbar`, `NotificationBellButton`, `ProfileMenu`, and logout `ConfirmDialog`.

4. **SuperAdminLayout (`src/components/layouts/admin-layout/SuperAdminLayout.tsx`)**
   - Reuses `DashboardShell` configured for `TAVQEN_ADMIN` across all 10 governance items (Dashboard, Account Management, Role Permissions, Village Settings, Module Settings, Notifications, Support Tickets, Audit Logs, Access Review, Profile).

## Development Preview Route

- `/design-system/layouts` (`src/app/design-system/layouts/page.tsx`) provides a development-only switcher across all 4 layouts and returns `404` (`notFound()`) in production builds.
