# Color Guidelines — GPDP Frontend

The portal uses a restrained pure-white palette inspired by Indian public-service portals. Use semantic tokens in components rather than introducing page-specific colors.

## Core Palette (`src/theme/tokens/colors.ts`)

- **Page and card backgrounds:** white `#FFFFFF`.
- **Secondary and muted surfaces:** `#F8FAFC` and `#F9FAFB`.
- **Borders and dividers:** `#E5E7EB`.
- **Primary action:** saffron-brown `#9A5B25`; hover `#7C451B`.
- **Official/navy accent:** `#1E3A5F`.
- **Text:** primary `#202020`, secondary `#475569`, muted `#64748B`.

## Status Colors

- **Complete / success:** `#2E7D32` with soft background `#E7F3E8`.
- **In progress / warning:** `#D97706` with soft background `#FFF7E8`.
- **Urgent / error:** `#C0392B` with soft background `#FCEBE8`.
- **Information:** `#1D4ED8` with soft background `#EAF1F9`.

Use the matching `status.*` tokens and pair color with a text label or icon; do not communicate status by color alone.

## Semantic Tokens (`src/theme/semantic-tokens/colors.ts`)

Use `bg.*`, `fg.*`, `border.*`, `action.*`, and `status.*` tokens for surfaces, text, controls, and status indicators. Citizen-specific aliases remain available for existing views, but should use the same palette rather than introducing new color families.

## Typography and Accessibility

Use Inter for Latin text and Noto Sans Devanagari for Hindi. Body copy should use a line-height close to `1.6`; preserve visible keyboard focus and sufficient text contrast.
