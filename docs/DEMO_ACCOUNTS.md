# DEMO ACCOUNTS & TEST CREDENTIALS (DEVELOPMENT ONLY)

> **Non-Production Data Only:** All phone numbers, invitation codes, and OTP values (`123456`) are synthetic mock data for local evaluation.

- Quick Switcher URL (Development mode): **`/demo`**

| Role | Login Route | Invitation Code / Credential | Mobile | Mock OTP |
|---|---|---|---|---|
| **Citizen (Existing)** | `/login` | — | `9876543210` | `123456` |
| **Citizen (New Onboarding)** | `/login` | — | `9876543299` | `123456` |
| **Sarpanch** | `/sarpanch` | `INV-SARPANCH-2026` | `9876542201` | `123456` |
| **Up-Sarpanch** | `/up-sarpanch` | `INV-UPSARPANCH-2026` | `9876542202` | `123456` |
| **Sachiv** | `/sachiv` | `INV-SACHIV-2026` | `9876542203` | `123456` |
| **Sahayak Sachiv** | `/sahayak-sachiv` | `INV-SAHAYAK-2026` | `9876542204` | `123456` |
| **Ward Panch (Ward 07)** | `/panch` | `INV-PANCH-2026` | `9876542205` | `123456` |
| **Kotwar** | `/kotwar` | `INV-KOTWAR-2026` | `9876542206` | `123456` |
| **Mate (Ward 09)** | `/mate` | `INV-MATE-2026` | `9876542207` | `123456` |
| **Gram Rojgar Sahayak (GRS)** | `/grs` | `INV-GRS-2026` | `9876542208` | `123456` |
| **Local Business Owner** | `/business` | Mobile + OTP Flow (or `9876543298` new biz) | `9876543219` | `123456` |
| **TAVQEN Super Admin** | `/admin` | `admin@tavqen.demo` / `demo-pass-2026` | — | — |

### Special Verification State Test Codes
- `INV-PENDING-2026` -> Routes to `pending-verification`
- `INV-DENIED-2026` -> Routes to `access-denied`
- `INV-EXPIRED-2026` -> Triggers expired invitation error
- `000000` (OTP) -> Triggers expired OTP error
