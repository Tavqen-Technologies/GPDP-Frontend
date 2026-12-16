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

## Interactive Accessibility Controls (Module 05 — `src/components/accessibility/`)

- **`SkipToContent`**: Fixed skip link (`#main-content`) revealed cleanly on `:focus-visible`.
- **`LanguageSwitcher`**: Switches `hi` / `en` via `NEXT_LOCALE` cookie, `usePreferenceStore`, `document.documentElement.lang`, and `router.refresh()` while preserving the current route.
- **`FontSizeControl`**: Adjusts `अ-`, `अ`, `अ+` across `sm` (`15px`), `md` (`16px`), `lg` (`18px`), and `xl` (`20px`) persisted cleanly via `gpdp-ui-preferences`.
- **`ReadAloudButton`**: Uses browser `window.speechSynthesis` on explicit click only (Play / Pause / Resume / Stop), skips `[data-confidential="true"]`, `[data-sensitive="true"]`, and password inputs, automatically cancels speech on unmount/route transitions, and shows a polite fallback message when speech synthesis is unavailable.
- **`VoiceInputButton`**: Uses browser `SpeechRecognition` / `webkitSpeechRecognition` only after explicit click (Hindi `hi-IN` / English `en-IN`), shows listening status, handles `not-allowed` permission denied and unsupported-browser states gracefully, and always delivers editable transcripts alongside normal keyboard text inputs.
- **`AccessibilityToolbar`**: Composes `FontSizeControl`, optional `ReadAloudButton`, optional high-contrast toggle, and `LanguageSwitcher`.
