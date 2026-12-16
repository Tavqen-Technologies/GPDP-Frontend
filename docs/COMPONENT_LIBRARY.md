# Component Library Inventory — GPDP Frontend

**Organization:** TAVQEN Technologies  
**UI Base:** Chakra UI v3 + Lucide React

## Direct Chakra UI v3 Primitives (No Wrapper Needed)

Use directly instead of thin wrappers:

- `Box`, `Flex`, `Stack`, `HStack`, `VStack`, `Grid`, `GridItem`, `SimpleGrid`, `Container`, `Center`
- `Heading`, `Text`, `Link` (with `next/link`), `Separator` (dividers)
- `Input`, `Textarea`, `Checkbox`, `RadioGroup`, `Switch`, `Badge`, `Avatar`, `Tooltip`, `Spinner`, `Skeleton`

## Custom Shared Component Catalog

### 1. UI Primitives (`src/components/ui/`)

| Component       | Import Path                   | Purpose                                                                                                               | Required Props       | Defaults                                          |
| --------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------- |
| `AppButton`     | `@/components/ui/button`      | Accessible button using GPDP `buttonRecipe` (`primary`, `secondary`, `outline`, `ghost`, `danger`, `success`, `link`) | —                    | `variant='primary'`, `size='md'`, `type='button'` |
| `AppIconButton` | `@/components/ui/icon-button` | Square accessible icon-only button                                                                                    | `aria-label`, `icon` | `variant='ghost'`, `size='md'`, `type='button'`   |
| `OTPInput`      | `@/components/ui/otp-input`   | Multi-digit OTP entry with paste, Backspace, Arrow keys, `one-time-code`                                              | —                    | `length=6`, `masked=false`                        |

### 2. Form Controls (`src/components/forms/`)

| Component           | Import Path                              | Purpose                                                                 | Required Props | Defaults                              |
| ------------------- | ---------------------------------------- | ----------------------------------------------------------------------- | -------------- | ------------------------------------- |
| `FormField`         | `@/components/forms/form-field`          | Label, required marker, helper text, `role="alert"` error, char count   | `children`     | `required=false`                      |
| `TextField`         | `@/components/forms/text-field`          | RHF-compatible text input (`forwardRef`)                                | —              | `size='md'`                           |
| `TextareaField`     | `@/components/forms/textarea-field`      | RHF-compatible multiline input (`forwardRef`)                           | —              | `size='md'`, `rows=4`                 |
| `SelectField`       | `@/components/forms/select-field`        | Accessible Chakra Select wrapper                                        | `options`      | `size='md'`                           |
| `CheckboxField`     | `@/components/forms/checkbox-field`      | Accessible checkbox with RHF `ref` + `onCheckedChange`                  | `label`        | `size='md'`                           |
| `RadioField`        | `@/components/forms/radio-field`         | Accessible radio group (vertical/horizontal)                            | `options`      | `orientation='vertical'`, `size='md'` |
| `SwitchField`       | `@/components/forms/switch-field`        | Accessible toggle switch (`forwardRef`)                                 | `label`        | —                                     |
| `DateField`         | `@/components/forms/date-field`          | Native mobile-friendly date input (`forwardRef`)                        | —              | `size='md'`                           |
| `MobileNumberField` | `@/components/forms/mobile-number-field` | 10-digit Indian mobile field with `+91` prefix & numeric keypad         | —              | `showCountryCode=true`, `size='md'`   |
| `ImageUpload`       | `@/components/forms/image-upload`        | Frontend-only image picker, camera capture, preview & objectURL cleanup | `label`        | `maxFiles=3`, `maxFileSizeBytes=5MB`  |
| `DocumentUpload`    | `@/components/forms/document-upload`     | Frontend-only PDF/image dropzone & file list                            | `label`        | `maxFiles=3`, `maxFileSizeBytes=5MB`  |

### 3. Cards (`src/components/cards/`)

| Component         | Import Path                           | Purpose                                                   | Required Props           | Defaults                                          |
| ----------------- | ------------------------------------- | --------------------------------------------------------- | ------------------------ | ------------------------------------------------- |
| `BaseCard`        | `@/components/cards/base-card`        | Composable header/body/footer card surface                | `children`               | `variant='outline'`, `size='md'`, `bordered=true` |
| `ServiceCard`     | `@/components/cards/service-card`     | Citizen/role service entry card (`Link` or action button) | `title`, `icon`          | `disabled=false`, `loading=false`                 |
| `StatCard`        | `@/components/cards/stat-card`        | Metric summary card with trend & percentage               | `title`, `value`         | `loading=false`                                   |
| `InformationCard` | `@/components/cards/information-card` | Announcement/scheme/notice summary card                   | `title`                  | —                                                 |
| `ActionCard`      | `@/components/cards/action-card`      | Card with primary & optional secondary actions            | `title`, `primaryAction` | —                                                 |
| `SummaryCard`     | `@/components/cards/summary-card`     | Key-value summary card with status & footer actions       | `title`, `rows`          | —                                                 |

### 4. Data Display (`src/components/data-display/`)

| Component       | Import Path                                | Purpose                                                                   | Required Props                                   | Defaults                                  |
| --------------- | ------------------------------------------ | ------------------------------------------------------------------------- | ------------------------------------------------ | ----------------------------------------- |
| `StatusBadge`   | `@/components/data-display/status-badge`   | Generic semantic badge (`success`, `warning`, `error`, `info`, `neutral`) | `label`                                          | `variant='neutral'`, `size='md'`          |
| `DataTable<T>`  | `@/components/data-display/data-table`     | Typed sortable/selectable table with mobile card fallback                 | `columns`, `data`, `getRowId`                    | `loading=false`, `selectable=false`       |
| `Pagination`    | `@/components/data-display/pagination`     | Canonical pagination with First/Prev/Next/Last & page size                | `page`, `totalItems`, `pageSize`, `onPageChange` | `pageSize=10`                             |
| `SearchBar`     | `@/components/data-display/search-bar`     | Debounced search with Hindi IME safety & clear button                     | `label`                                          | `debounceMs=300`                          |
| `FilterBar`     | `@/components/data-display/filter-bar`     | Desktop inline filters + mobile bottom drawer + chips                     | `filters`, `values`, `onChange`, `onClearAll`    | —                                         |
| `Timeline`      | `@/components/data-display/timeline`       | Chronological status timeline                                             | `items`                                          | —                                         |
| `ProgressBar`   | `@/components/data-display/progress-bar`   | Accessible progress bar with percentage                                   | `value`                                          | `min=0`, `max=100`, `showPercentage=true` |
| `StepIndicator` | `@/components/data-display/step-indicator` | Multi-step workflow indicator (horizontal/vertical)                       | `steps`, `currentStep`                           | `orientation='horizontal'`                |
| `KeyValueList`  | `@/components/data-display/key-value-list` | Semantic `<dl>` label/value rows                                          | `items`                                          | `divided=true`                            |

### 5. Feedback (`src/components/feedback/`)

| Component                                                          | Import Path                            | Purpose                                                    | Required Props                                              | Defaults                            |
| ------------------------------------------------------------------ | -------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------- |
| `AppAlert`                                                         | `@/components/feedback/alert`          | Inline accessible status banner                            | `description`                                               | `status='info'`                     |
| `AppToaster` / `notify`                                            | `@/components/feedback/toast`          | Deduplicated Chakra v3 toast notifications                 | `title` (on `notify.*`)                                     | `duration=4000` (6000 error)        |
| `AppModal`                                                         | `@/components/feedback/modal`          | Focus-trapped modal dialog                                 | `open`, `onOpenChange`, `title`, `children`                 | `size='md'`, `showCloseButton=true` |
| `ConfirmDialog`                                                    | `@/components/feedback/confirm-dialog` | Async confirmation dialog with duplicate-submit protection | `open`, `onOpenChange`, `title`, `description`, `onConfirm` | `danger=false`                      |
| `AppDrawer`                                                        | `@/components/feedback/drawer`         | Slide-over drawer (`start`, `end`, `bottom`)               | `open`, `onOpenChange`, `title`, `children`                 | `placement='end'`, `size='sm'`      |
| `EmptyState`                                                       | `@/components/feedback/empty-state`    | Empty collection state with optional CTA                   | `title`                                                     | —                                   |
| `ErrorState`                                                       | `@/components/feedback/error-state`    | Safe error state with retry callback                       | `title`, `description`                                      | `retryLabel='Retry'`                |
| `OfflineState`                                                     | `@/components/feedback/offline-state`  | Network-disconnected guidance state                        | `title`, `description`                                      | `retryLabel='Retry'`                |
| `SuccessState`                                                     | `@/components/feedback/success-state`  | Confirmation state with actions                            | `title`                                                     | —                                   |
| `PageLoader` / `LoadingSpinner`                                    | `@/components/feedback/page-loader`    | Accessible `aria-busy` spinner/page loader                 | —                                                           | `minHeight='50vh'`                  |
| `CardSkeleton` / `TableSkeleton` / `ListSkeleton` / `FormSkeleton` | `@/components/feedback/skeletons`      | Layout-preserving skeleton placeholders                    | —                                                           | —                                   |

### 6. Navigation & Layout Helpers (`src/components/navigation/`, `src/components/common/`)

- `Breadcrumb`, `BackButton`, `AppTabs` (`src/components/navigation/`)
- `PageHeader`, `SectionHeader`, `ResponsiveContainer`, `ResponsiveGrid`, `SectionWrapper`, `ContentStack`, `IconWrapper`, `VisuallyHidden`, `RoleGuard`, `PermissionGuard` (`src/components/common/`)
