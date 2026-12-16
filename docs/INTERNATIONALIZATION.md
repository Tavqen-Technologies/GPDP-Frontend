# Internationalization (i18n) — GPDP Frontend

## Configuration

- **Library:** `next-intl` (App Router server integration without `[locale]` URL prefixes).
- **Default Locale:** `hi` (Hindi)
- **Secondary Locale:** `en` (English)
- **Timezone:** `Asia/Kolkata` (`APP_CONFIG.timezone`)
- **Translation Files:** `messages/hi.json` and `messages/en.json`

## Namespaces

`app`, `setup`, `common`, `navigation`, `accessibility`, `auth`, `citizen`, `complaints`, `notices`, `schemes`, `gramSabha`, `projects`, `members`, `localServices`, `notifications`, `profile`, `validation`, `errors`

## Indian Localization Utilities

- `src/utils/format-date.ts` — Formats dates/times in `hi-IN` / `en-IN` using `Asia/Kolkata`.
- `src/utils/format-currency.ts` — Formats INR currency (`₹`) using Indian lakh/crore grouping.
- `src/utils/format-number.ts` — Formats numbers using Indian grouping.

## Authoring Rules

- Keep key parity across `messages/hi.json` and `messages/en.json`.
- Never translate technical identifiers, route paths, enum codes, or API field names.
- Persist user language choice only via `usePreferenceStore` (`gpdp-ui-preferences`) and the `NEXT_LOCALE` cookie.
