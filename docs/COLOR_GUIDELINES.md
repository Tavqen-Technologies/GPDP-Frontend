# Color Guidelines — GPDP Frontend

## Palette Source

Aligned with the approved **Google Stitch GPDP HTML Design System** tokens (`light-primary`, `light-secondary`, `light-surface`, `light-on-surface`, `light-outline-variant`, and semantic status pairs).

## Core Scales (`src/theme/tokens/colors.ts`)

- **Primary (`primary.50` – `primary.950`, Panchayat Forest Green):** `#EDF7F2` (`50`), `#A4F3CC` (`100`), `#89D6B1` (`200`), `#92D5A8` (`300`), `#3FA47A` (`400`), `#228760` (`500`), `#176B4D` (`600`), `#005138` (`700`), `#00391E` (`800`), `#17352C` (`900`), `#0B1F19` (`950`).
- **Secondary / Accent (`secondary.*`, Warm Saffron Gold):** `#E69520` (`600` primary accent), `#FFEEDF` (`50` container), `#D48414` (`700` hover), `#2B1700` (`950` high-contrast foreground).
- **Neutral (`neutral.*`, Warm Parchment & Forest Ink):** Page `#FFF9EF` (`50`), Card `#FFFFFF` (`0`), Container Low `#F7F1E6` (`100`), Container `#EFE9DD` (`200`), Default Border `#BEC9C1` (`300`), Strong Border `#57615A` (`500`), Muted Text `#2F4C43` (`600`), Primary Text `#17352C` (`900`), Dark Surface `#111411` (`950`).
- **Status (`status.*`):** Success `#2E8B57` (`#C2FFD2` container / `#00210F` fg), Warning `#B86B00` (`#FFEEE1` / `#2D1600`), Error `#B3261E` (`#FFDAD5` / `#410001`), Info `#1769AA` (`#D1E4FF` / `#001D36`).

## Semantic Tokens (`src/theme/semantic-tokens/colors.ts`)

- Surfaces: `bg.page`, `bg.surface`, `bg.panel`, `bg.subtle`, `bg.muted`, `bg.emphasized`, `bg.inverted`
- Text: `fg.default`, `fg.muted`, `fg.subtle`, `fg.inverted`
- Borders: `border.default`, `border.strong`, `border.focus`
- Actions: `action.primary` (`.hover`, `.active`, `.subtle`, `.fg`), `action.secondary` (`.hover`, `.subtle`, `.fg`)
- Status: `status.success`, `status.warning`, `status.error`, `status.info`, `status.neutral` (each with `.subtle`, `.border`, `.fg`)

## Accessibility & Dark Mode Extensibility

- Light mode is prioritized and default.
- All semantic tokens use `{ _light, _dark }` maps matching Stitch light and dark definitions so future dark mode support can be enabled without rewriting component props.
- Status states always combine semantic color tokens with text labels and Lucide icons (`src/theme/status-styles.ts`).
