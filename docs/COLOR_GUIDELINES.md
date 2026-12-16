# Color Guidelines — GPDP Frontend

## Palette Source

Because Stitch visual exports and local wireframe PDFs were unavailable in `docs/stitch-designs/` and `docs/wireframes/`, the **provisional government portal palette** is configured as the active baseline.

## Core Scales (`src/theme/tokens/colors.ts`)

- **Primary (`primary.50` – `primary.950`):** `#EFF6FF`, `#DBEAFE`, `#BFDBFE`, `#93C5FD`, `#60A5FA`, `#3B82F6`, `#2563EB` (600), `#1D4ED8` (700), `#1E40AF` (800), `#1E3A8A` (900), `#172554` (950).
- **Secondary (`secondary.*`):** `#0F766E` (`700`), `#CCFBF1` (`100` light), `#115E59` (`800` dark).
- **Neutral (`neutral.*`):** Page `#F8FAFC` (`50`), Card `#FFFFFF` (`0`), Section `#F1F5F9` (`100`), Primary Text `#0F172A` (`900`), Secondary Text `#475569` (`600`), Muted Text `#64748B` (`500`), Default Border `#E2E8F0` (`200`), Strong Border `#94A3B8` (`400`).
- **Status (`status.*`):** Success `#15803D`, Warning `#B45309`, Error `#B91C1C`, Info `#1D4ED8`.

## Semantic Tokens (`src/theme/semantic-tokens/colors.ts`)

- Surfaces: `bg.page`, `bg.surface`, `bg.panel`, `bg.subtle`, `bg.muted`, `bg.emphasized`, `bg.inverted`
- Text: `fg.default`, `fg.muted`, `fg.subtle`, `fg.inverted`
- Borders: `border.default`, `border.strong`, `border.focus`
- Actions: `action.primary` (`.hover`, `.active`, `.subtle`, `.fg`), `action.secondary` (`.hover`, `.subtle`, `.fg`)
- Status: `status.success`, `status.warning`, `status.error`, `status.info`, `status.neutral` (each with `.subtle`, `.border`, `.fg`)

## Accessibility & Dark Mode Extensibility

- Light mode is prioritized and default.
- All semantic tokens use `{ _light, _dark }` maps so future dark mode support can be enabled without rewriting component props.
- Status states always combine semantic color tokens with text labels and Lucide icons (`src/theme/status-styles.ts`).
