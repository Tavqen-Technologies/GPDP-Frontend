# Typography Guidelines — GPDP Frontend

## Font Families

Configured via `next/font/google` in `src/app/layout.tsx` and mapped to Chakra tokens in `src/theme/tokens/typography.ts`:

- **Hindi (Primary):** `Noto Sans Devanagari` (`--font-noto-devanagari`), weights `400`, `500`, `600`, `700`, `display: 'swap'`.
- **English (Secondary):** `Inter` (`--font-inter`), weights `400`, `500`, `600`, `700`, `display: 'swap'`.
- **System Fallbacks:** `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Mangal", sans-serif`.

## Devanagari Legibility Rules

- Use `rem`-based font sizes and `lineHeight: 1.6` (`normal`) for body copy so Devanagari vowel marks (matras) above/below characters never clip.
- Avoid cramped negative tracking on Devanagari headings.

## Text Styles (`src/theme/text-styles.ts`)

| Token        | Mobile             | Desktop            | Weight |
| ------------ | ------------------ | ------------------ | ------ |
| `display`    | `1.875rem` (30px)  | `2.5rem` (40px)    | `700`  |
| `heading1`   | `1.625rem` (26px)  | `2rem` (32px)      | `700`  |
| `heading2`   | `1.4375rem` (23px) | `1.75rem` (28px)   | `600`  |
| `heading3`   | `1.25rem` (20px)   | `1.5rem` (24px)    | `600`  |
| `heading4`   | `1.125rem` (18px)  | `1.25rem` (20px)   | `600`  |
| `bodyLarge`  | `1.125rem` (18px)  | `1.125rem` (18px)  | `400`  |
| `bodyMedium` | `1rem` (16px)      | `1rem` (16px)      | `400`  |
| `bodySmall`  | `0.875rem` (14px)  | `0.875rem` (14px)  | `400`  |
| `label`      | `0.875rem` (14px)  | `0.9375rem` (15px) | `600`  |
| `caption`    | `0.8125rem` (13px) | `0.875rem` (14px)  | `400`  |

## Accessibility Font Scaling

`usePreferenceStore` (`fontSize: 'sm' | 'md' | 'lg' | 'xl'`) syncs `data-font-scale` onto `<html>` via `AccessibilitySync`, scaling root `rem` (`15px` / `16px` / `18px` / `20px`) cleanly without hydration mismatches.
