# Component Usage Guide — GPDP Frontend

## Composing a Future Feature Page

Feature modules in `src/features/<module>/` should compose shared components rather than rewriting UI primitives or calling `fetch()` inside shared components.

```tsx
'use client';

import { ResponsiveContainer } from '@/components/common/responsive-container';
import { PageHeader } from '@/components/common/page-header';
import { ContentStack } from '@/components/common/section-wrapper';
import { SearchBar } from '@/components/data-display/search-bar';
import { DataTable, type DataTableColumn } from '@/components/data-display/data-table';
import { Pagination } from '@/components/data-display/pagination';
import { StatusBadge } from '@/components/data-display/status-badge';
import { AppButton } from '@/components/ui/button';

// Parent feature module owns TanStack Query fetching, state, and translated strings.
export function ExampleModuleShell() {
  // 1. Fetch data via TanStack Query + src/services/api/
  // 2. Pass rows, loading, error, onRetry, onSortChange, and onPageChange into DataTable + Pagination
}
```

## Form Integration Pattern (React Hook Form + Zod)

```tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { TextField } from '@/components/forms/text-field';
import { MobileNumberField } from '@/components/forms/mobile-number-field';
import { AppButton } from '@/components/ui/button';
import { loginMobileSchema } from '@/schemas';

// Register inputs directly via {...register('mobile')} and pass field error strings to `error`.
```

## Upload Security Reminder

`ImageUpload` and `DocumentUpload` perform **client-side selection and preview only**. Future backend APIs must re-validate MIME types, magic bytes, file sizes, and malware scanning before persisting attachments.
