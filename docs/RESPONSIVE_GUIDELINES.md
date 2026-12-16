# Responsive Guidelines — GPDP Frontend

## Breakpoints (`src/theme/breakpoints.ts`)

Mobile-first scale:

- `base`: `0px` (reference mobile `375px`, tested down to `320px`)
- `sm`: `480px`
- `md`: `768px`
- `lg`: `1024px`
- `xl`: `1280px` (reference desktop `1440px`)
- `2xl`: `1536px` (tested up to `1920px`)

## Layout Tokens (`src/theme/tokens/sizes.ts`, `spacing.ts`)

- **Horizontal Page Padding:** `px={{ base: 4, md: 6, lg: 8 }}` (`16px` mobile, `24px` tablet, `32px` desktop)
- **Max Container Width:** `containerPage` (`1280px` / `80rem`) and `containerContent` (`1200px` / `75rem`)
- **Navigation Dimensions:** `navHeader` (`64px`), `navMobile` (`64px`), `navSidebar` (`264px`)
- **4px Spacing Scale:** `0`, `4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`, `40px`, `48px`, `64px`, `80px`, `96px`

## Responsive Rules

1. Use a single responsive component tree with Chakra object/array props (`columns={{ base: 1, md: 2, lg: 3 }}`); never create duplicate mobile/desktop pages.
2. Wrap wide data tables in `<Box overflowX="auto">` on smaller screens rather than overflowing the viewport.
3. Never hide horizontal overflow globally (`overflow-x: hidden` on `body`) to mask layout bugs.
