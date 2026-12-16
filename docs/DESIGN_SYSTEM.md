# Design System — GPDP Frontend

**Organization:** TAVQEN Technologies  
**UI Engine:** Chakra UI v3 (`@chakra-ui/react`) + Lucide React

## Design Reference Audit (Step 01)

- **Local Reference Directories (`docs/wireframes/`, `docs/user-flows/`, `docs/stitch-designs/`):** Placeholder `.gitkeep` files initially; Stitch HTML template exports were supplied directly for Public Landing, Panchayat Profile, Notice Board, Gram Sabha, Complaint Submission, and Complaint Tracking, and their palette (`#176B4D`, `#E69520`, `#FFF9EF`, `#17352C`, `#BEC9C1`) and status containers are integrated into `src/theme/`.

## Theme Architecture (`src/theme/`)

- `system.ts` — Composes `createSystem(defaultConfig, themeConfig)` with custom tokens, semantic tokens, textStyles, layerStyles, globalCss, and component recipes.
- `tokens/` — Raw scales (`colors.ts`, `typography.ts`, `spacing.ts`, `sizes.ts`, `radii.ts`, `shadows.ts`, `borders.ts`, `z-index.ts`, `animations.ts`).
- `semantic-tokens/` — Theme-aware tokens (`colors.ts`, `shadows.ts`, `sizes.ts`) extensible for future dark mode.
- `recipes/` — Button, Input, Textarea, Badge, Card, Checkbox, Select, Table, Field, RadioGroup, Switch, PinInput, and Alert recipes.
- `status-styles.ts` — Semantic tone + Lucide icon mappings for Complaint (8), Project (5), and Account Verification (4) statuses.
- `icons.ts` — Standard Lucide sizes (`16`, `20`, `24`, `32`, `40`) and stroke width (`1.75`).

## Developer Usage Examples

```tsx
import { Box, Heading, Text, chakra, useRecipe } from '@chakra-ui/react';
import { buttonRecipe } from '@/theme';

export function ExampleSurface() {
  const getButton = useRecipe({ recipe: buttonRecipe });

  return (
    <Box layerStyle="cardDefault" bg="bg.surface">
      <Heading textStyle="heading2" color="fg.default">
        शिकायत दर्ज करें
      </Heading>
      <Text textStyle="bodyMedium" color="fg.muted">
        अपनी समस्या का विवरण दर्ज करें।
      </Text>
      <chakra.button type="button" css={getButton({ variant: 'primary', size: 'md' })}>
        जमा करें
      </chakra.button>
    </Box>
  );
}
```

## Rules for Future Components

1. Never hardcode hex color values in feature components; always reference semantic tokens (`bg.surface`, `fg.default`, `action.primary`, `status.error`, etc.).
2. Use `textStyle` (`display`, `heading1`–`heading4`, `bodyLarge`, `bodyMedium`, `bodySmall`, `label`, `caption`) and `layerStyle` (`cardDefault`, `noticeCard`, `schemeCard`, etc.).
3. Import Lucide icons individually via named imports and use `ICON_SIZES` / `ICON_STROKE_WIDTH`.
4. `/design-system` is strictly a development-only preview and returns `notFound()` (404) in production.
