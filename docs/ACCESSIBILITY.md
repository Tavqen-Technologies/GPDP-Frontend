# Accessibility Guidelines (WCAG 2.2 AA) — GPDP Frontend

GPDP serves rural Indian citizens, elderly residents, students, and Panchayat officials with varying digital literacy and device quality.

## Implemented Standards

1. **Touch Targets:** Primary interactive buttons, inputs, select triggers, checkboxes, radios, switches, and OTP boxes enforce a minimum height of `44px` (`sizes.touchTarget`).
2. **Visible Keyboard Focus:** Global `:focus-visible` and component recipes apply a high-visibility `2px` / `3px` blue focus ring (`shadows.focus` / `border.focus`).
3. **Color Contrast:**
   - Primary text `#0F172A` on `#FFFFFF` / `#F8FAFC` exceeds `15:1`.
   - Secondary text `#475569` on `#FFFFFF` exceeds `7:1`; muted text `#64748B` on `#FFFFFF` exceeds `4.5:1`.
   - Status badges and alerts use dark accessible foreground tokens (`status.*.fg`) on light tinted backgrounds (`status.*.subtle`) with explicit borders (`status.*.border`).
4. **Never Rely on Color Alone:** Status badges (`src/theme/status-styles.ts`) pair color tones with Hindi/English text labels and Lucide icons.
5. **Icon Accessibility:** Decorative icons carry `aria-hidden="true"`; icon-only buttons require explicit `aria-label`.
6. **Reduced Motion & Font Scaling:** `globalCss` honors both `@media (prefers-reduced-motion: reduce)` and `usePreferenceStore` (`reducedMotion`, `highContrast`, `fontSize: 'sm' | 'md' | 'lg' | 'xl'`).
7. **Text Wrapping & Zoom:** `overflowWrap: 'break-word'` and `rem`-based scales preserve readability up to 200% browser zoom without clipping Devanagari glyphs.
