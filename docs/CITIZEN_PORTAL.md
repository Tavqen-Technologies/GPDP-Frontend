# GPDP Citizen Portal — Architecture & Feature Summary

**Company:** TAVQEN Technologies  
**Product:** GPDP (Gram Panchayat Digital Platform)  
**Scope:** Phase 02 — Modules 09–20 (Frontend-Only, Synthetic Demo Data via MSW)

## Portal Capabilities

- **Hindi-first & English-ready:** Default `hi` locale with runtime switching (`NEXT_LOCALE`), Devanagari font rendering (`Noto Sans Devanagari` + `Inter`), `अ-`/`अ`/`अ+` font scaling, browser read-aloud (`speechSynthesis`), and voice typing fallback (`SpeechRecognition`).
- **Modular Feature Folders (`src/features/`):**
  - `auth/` — Citizen OTP login (`+91` mobile, demo OTP `123456`, expired test `000000`), profile completion, route guard (`AuthRouteGuard`)
  - `dashboard/` — Citizen Homepage (`/`, dual public & logged-in modes) with 13 sections, debounced global search, 6 Quick Services, Village Stats
  - `complaints/` — 8-category registration (`ImageUpload`, explicit GPS, voice typing, on-behalf & confidential modes), print/PDF receipt, tracking, timeline, citizen/staff replies, close & reopen
  - `notices/` — Searchable & categorized notices, Latest/Saved tabs, lazy-loaded PDF/image `DocumentViewer`, Web Share + clipboard fallback
  - `schemes/` — Government schemes catalog, safe official links (`isSafeExternalUrl`), preliminary mock eligibility checker (zero Aadhaar/bank fields)
  - `gram-sabha/` — Upcoming schedule, agenda & documents, suggestion form with reference ID, previous decisions & minutes PDF
  - `members/` — Panchayat representatives directory & desk contact profiles
  - `notifications/` — All/Unread tabs, category filter, instant header unread badge sync
  - `projects/` — Public works budget/expenditure/remaining math (`formatCurrency`), milestone timeline, before/after samples
  - `local-services/` — Searchable 12-category local trades & shops directory
  - `profile/` & `village-profile/` — Profile summary, edit profile sync, preferences & accessibility, single-village demo profile (`Demo Gram Panchayat, Balaghat, MP`)
