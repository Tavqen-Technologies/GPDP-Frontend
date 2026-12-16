# Accessibility Guidelines (WCAG 2.2 AA) — GPDP Frontend

GPDP serves rural Indian citizens, elderly residents, students, and Panchayat officials with varying digital literacy and device quality.

## Design System & Component Guarantees

1. **Touch Targets:** `AppButton`, `AppIconButton`, `TextField`, `SelectField`, `CheckboxField`, `RadioField`, `SwitchField`, `OTPInput`, and `AppTabs` triggers enforce a `44px` (`sizes.touchTarget`) minimum height at default interactive sizes.
2. **Visible Keyboard Focus:** Global `:focus-visible` and component recipes apply a high-visibility `2px` / `3px` blue focus ring (`shadows.focus` / `border.focus`).
3. **Semantic Buttons & Links:** Interactive triggers use native `<button>` (`type="button"` default) or Next.js `<Link>`; clickable `<div>` elements are prohibited. `ServiceCard` never nests interactive elements inside links.
4. **Accessible Modals & Drawers:** `AppModal`, `ConfirmDialog`, and `AppDrawer` use Chakra UI v3 `Dialog` / `Drawer` for focus trapping, Escape handling, focus restoration, and `initialFocusEl` on Cancel for destructive confirmations.
5. **Form Accessibility:** `FormField` associates labels, required markers, helper text, and `role="alert"` error messages. `MobileNumberField` sets `type="tel"`, `inputMode="numeric"`, and `autoComplete="tel-national"`; `OTPInput` sets `autoComplete="one-time-code"` and supports keyboard arrows, Backspace, and paste.
6. **Color Contrast & Non-Color Indicators:** `StatusBadge`, `AppAlert`, `Timeline`, and `ErrorState` pair semantic contrast tokens with Hindi/English labels and Lucide icons.
7. **Screen Readers & Live Regions:** Decorative icons carry `aria-hidden="true"`; `AppIconButton` requires `aria-label` at compile time; `AppAlert`, `PageLoader`, `OfflineState`, and `SuccessState` use `role="status"` / `role="alert"` and `aria-busy`.
8. **Reduced Motion & Zoom:** `globalCss` honors `prefers-reduced-motion` and `usePreferenceStore` (`fontSize: 'sm' | 'md' | 'lg' | 'xl'`).
