# Citizen Portal Route Inventory (`ROUTES`)

Public citizen routes are organized under the `src/app/(citizen)/` Next.js App Router route group so `/` serves the Citizen Homepage directly and URLs stay clean without a `/citizen` prefix. Legacy `/citizen` and `/citizen/*` paths are preserved via Server Component redirects that retain dynamic IDs and query parameters. Official dashboards (`/sarpanch`, `/admin`, etc.) remain unchanged.

| Module | Route                         | Purpose                                             | Access Mode   |
| ------ | ----------------------------- | --------------------------------------------------- | ------------- |
| Auth   | `/login`                      | Citizen Mobile + OTP login (supports `?redirect=`)  | Public        |
| Auth   | `/verify-otp`                 | OTP entry screen                                    | Public        |
| Auth   | `/complete-profile`           | New citizen onboarding (name, ward, language)       | Authenticated |
| Auth   | `/unauthorized`               | Cross-role/unauthorized fallback                    | Public        |
| 09     | `/`                           | Public & Logged-in Citizen Homepage (13 sections)   | Public + Dual |
| 10     | `/complaints/new`             | Complaint registration workflow                     | Protected     |
| 10     | `/complaints/[id]/receipt`    | Print/PDF-friendly complaint receipt                | Protected     |
| 11     | `/complaints`                 | My Complaints list, filters, search, pagination     | Protected     |
| 11     | `/complaints/[id]`            | Tracking timeline, replies, close & reopen          | Protected     |
| 12     | `/notices`                    | Digital Notice Board (Latest / Saved)               | Public        |
| 12     | `/notices/[id]`               | Notice detail & lazy-loaded PDF/Image viewer        | Public        |
| 13     | `/schemes`                    | Government Schemes directory & filters              | Public        |
| 13     | `/schemes/[id]`               | Scheme details & preliminary demo eligibility check | Public        |
| 14     | `/gram-sabha`                 | Upcoming Gram Sabha schedule                        | Public        |
| 14     | `/gram-sabha/[id]`            | Full agenda, docs & submitted suggestions           | Public        |
| 14     | `/gram-sabha/[id]/suggestion` | Submit Gram Sabha suggestion                        | Protected     |
| 14     | `/gram-sabha/decisions`       | Previous meeting decisions & minutes PDF            | Public        |
| 15     | `/members`                    | Panchayat representatives directory                 | Public        |
| 15     | `/members/[id]`               | Representative profile & desk hours                 | Public        |
| 16     | `/notifications`              | Notification center (All / Unread / Read sync)      | Protected     |
| 17     | `/projects`                   | Development works transparency list                 | Public        |
| 17     | `/projects/[id]`              | Budget breakdown, milestones & before/after         | Public        |
| 18     | `/local-services`             | Searchable local service providers                  | Public        |
| 18     | `/local-services/[id]`        | Provider profile & public contact                   | Public        |
| 19     | `/profile`                    | Citizen profile summary                             | Protected     |
| 19     | `/profile/edit`               | Edit name, ward, language, optional avatar          | Protected     |
| 19     | `/preferences`                | Language, font scaling, high-contrast, logout       | Protected     |
| 19     | `/village-profile`            | Gram Panchayat stats, wards & public facilities     | Public        |
| Legacy | `/citizen`, `/citizen/*`      | Server-side backward-compatible redirects to `/*`   | Redirect      |
