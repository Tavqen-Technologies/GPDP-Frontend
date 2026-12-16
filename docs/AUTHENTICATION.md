# Authentication & Role Management — GPDP Frontend

> **Frontend-Only Disclaimer:** All authentication flows in this phase use synthetic mock data via MSW (`/api/auth/*`) and client-side Zustand state (`useAuthStore`). Production OTP delivery, session tokens, official invitation approval, and authorization checks **must** be implemented and enforced by the backend API.

## Implemented Flows (Module 08)

1. **Login Selection (`/login` -> `LoginExperience`)**
   - Options: नागरिक लॉगिन (`Citizen Login`), पंचायत अधिकारी लॉगिन (`Panchayat Official Login` -> `/invitation`), व्यवसाय पंजीकरण / लॉगिन (`Business Registration / Login`), and `Admin Sign In` (`/admin-login`).
   - Includes a development-only **11-Role Demo Account Selector** (`DevRoleSelector`) which returns `null` when `NODE_ENV === 'production' || environment.isProduction`.

2. **Citizen & Business Mobile + OTP Flow (`MobileOtpFlow`, `/verify-otp`)**
   - `+91` 10-digit Indian mobile validation (`indianMobileSchema`).
   - 6-digit `OTPInput` with 30-second resend countdown, change mobile option, invalid OTP (`999999`), and expired OTP (`000000`) error states.
   - Development test OTP: `123456` (no real SMS sent; zero OTPs persisted to browser storage).
   - Existing citizen preset (`9876543210`) -> `/citizen`; New citizen (`9876543299`) -> `/complete-profile`.
   - Existing business (`9876543219`) -> `/business`; New business (`9876543298`) -> `/complete-profile`.

3. **Profile Completion (`/complete-profile` -> `CompleteProfileForm`)**
   - RHF + Zod validation for full name, 15-ward selector, preferred language (`hi`/`en`), read-only masked mobile & single-village context (`Demo Gram Panchayat, Balaghat`).

4. **Official Invitation Verification (`/invitation` -> `OfficialInvitationFlow`)**
   - Self-selection of official roles is restricted; officials enter appointment codes (`INV-SARPANCH-2026`, `INV-SACHIV-2026`, `INV-PENDING-2026`, `INV-EXPIRED-2026`, `INV-DENIED-2026`).
   - Approved -> role dashboard (`/{role}`); Pending -> `/access-pending`; Denied -> `/access-denied`; Expired/Invalid -> localized alert error.

5. **Admin Sign In (`/admin-login` -> `AdminSignInForm`)**
   - Separate administrator login form (`admin@tavqen.demo` + 6+ char demo passcode; rejects `invalid-demo`) -> `/admin`.

6. **Route Guards & Session Pages**
   - `AuthRouteGuard` protects all 11 minimal role landing routes (`/citizen`, `/sarpanch`, `/up-sarpanch`, `/sachiv`, `/sahayak-sachiv`, `/panch`, `/kotwar`, `/mate`, `/grs`, `/business`, `/admin`), redirecting unauthenticated sessions to `/login`, pending users to `/access-pending`, and cross-role access attempts to `/unauthorized`.
   - Dedicated status pages: `/unauthorized`, `/access-denied`, `/session-expired`.
   - Logout triggers `ConfirmDialog`, clears `useAuthStore` session state, and calls `clearUserQueryCache()`.
