# Wireframe & Stitch Design Coverage Matrix

> **Reference Availability Note:** `docs/wireframes/` (`GPDP_Wireframes.pdf`), `docs/user-flows/` (`GPDP-All-Feature-Flows.pdf`), and `docs/stitch-designs/` contain placeholder `.gitkeep` files locally, while Stitch HTML exports for Public Landing, Panchayat Profile, Notice Board, Gram Sabha, Complaint Submission, and Complaint Tracking were supplied directly and their design tokens (`#176B4D`, `#E69520`, `#FFF9EF`, `#17352C`, `#BEC9C1`) are integrated into `src/theme/`. All 12 citizen modules are served cleanly at `/` (`src/app/(citizen)/`).

| Wireframe Pages | Module / Screen                                                              | Route                                                                             | Status      |
| --------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ----------- |
| Pages 01–03     | Citizen Homepage (Dual public/logged-in, 13 sections, 6 quick services)      | `/`                                                                               | Implemented |
| Pages 04–06     | Complaint Registration & Receipt (Print/PDF layout, mock tracking ID)        | `/complaints/new`, `/complaints/[id]/receipt`                                     | Implemented |
| Pages 07–08     | My Complaints & Complaint Detail Tracking (Timeline, replies, close, reopen) | `/complaints`, `/complaints/[id]`                                                 | Implemented |
| Pages 09–10     | Digital Notice Board (Search, filters, Latest/Saved tabs, Share)             | `/notices`                                                                        | Implemented |
| Pages 11–12     | Notice Details & Lazy PDF/Image Viewer + Read Aloud                          | `/notices/[id]`                                                                   | Implemented |
| Pages 13–14     | Government Schemes Directory & Category/Deadline Filters                     | `/schemes`                                                                        | Implemented |
| Pages 15–16     | Scheme Details & Preliminary Demo Eligibility Checker                        | `/schemes/[id]`                                                                   | Implemented |
| Pages 17–18     | Gram Sabha Meetings Schedule & Agenda Details                                | `/gram-sabha`, `/gram-sabha/[id]`                                                 | Implemented |
| Pages 19–20     | Gram Sabha Citizen Suggestion Submission & Reference ID                      | `/gram-sabha/[id]/suggestion`                                                     | Implemented |
| Pages 21–22     | Previous Gram Sabha Decisions & Minutes PDF                                  | `/gram-sabha/decisions`                                                           | Implemented |
| Pages 23–24     | Panchayat Representatives Directory & Member Profile                         | `/members`, `/members/[id]`                                                       | Implemented |
| Pages 25–26     | Notification Center & Header Unread Badge Sync                               | `/notifications`                                                                  | Implemented |
| Flows C05–C07   | Development Works, Local Services, Profile, Preferences, Village Profile     | `/projects*`, `/local-services*`, `/profile*`, `/preferences`, `/village-profile` | Implemented |
