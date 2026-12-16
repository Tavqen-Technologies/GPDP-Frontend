import type { ReactNode } from 'react';
import type { SortDirection } from '@/types';

export interface DataTableColumn<T> {
  id: string;
  header: string;
  accessorKey?: keyof T;
  renderCell?: (row: T) => ReactNode;
  sortable?: boolean;
  numeric?: boolean;
}

export interface DataTableProps<T> {
  columns: readonly DataTableColumn<T>[];
  data: readonly T[];
  getRowId: (row: T) => string;
  caption?: string;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  sortBy?: string;
  sortOrder?: SortDirection;
  onSortChange?: (columnId: string, nextOrder: SortDirection) => void;
  selectable?: boolean;
  selectedRowIds?: readonly string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  renderRowActions?: (row: T) => ReactNode;
  actionsHeader?: string;
  renderMobileCard?: (row: T) => ReactNode;
}
