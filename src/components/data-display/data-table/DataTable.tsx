'use client';

import { Box, Checkbox, HStack, Skeleton, Stack, Table, Text } from '@chakra-ui/react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { AppButton } from '@/components/ui/button';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { SortDirection } from '@/types';
import type { DataTableColumn, DataTableProps } from './DataTable.types';

function renderDefaultCell<T>(row: T, column: DataTableColumn<T>): ReactNode {
  if (column.renderCell) {
    return column.renderCell(row);
  }
  if (column.accessorKey) {
    const val = row[column.accessorKey];
    return val === null || val === undefined ? '—' : String(val);
  }
  return '—';
}

/**
 * Strongly typed accessible data table with sorting, selection, loading/empty/error states,
 * horizontal scroll, and optional mobile card rendering.
 */
export function DataTable<T>({
  columns,
  data,
  getRowId,
  caption,
  loading = false,
  error,
  onRetry,
  emptyTitle = 'No records found',
  emptyDescription,
  sortBy,
  sortOrder,
  onSortChange,
  selectable = false,
  selectedRowIds = [],
  onSelectionChange,
  renderRowActions,
  actionsHeader = 'Actions',
  renderMobileCard,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <Stack gap={3} width="full" aria-busy="true">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} height="48px" width="full" borderRadius="md" />
        ))}
      </Stack>
    );
  }

  if (error) {
    return (
      <Box layerStyle="emptyStateContainer" textAlign="center" role="alert">
        <Stack gap={3} align="center">
          <Text textStyle="bodyMedium" color="status.error.fg" fontWeight="medium">
            {error}
          </Text>
          {onRetry ? (
            <AppButton variant="outline" size="sm" onClick={onRetry}>
              Retry
            </AppButton>
          ) : null}
        </Stack>
      </Box>
    );
  }

  if (data.length === 0) {
    return (
      <Box layerStyle="emptyStateContainer" textAlign="center">
        <Stack gap={1.5} align="center">
          <Text textStyle="heading4">{emptyTitle}</Text>
          {emptyDescription ? (
            <Text textStyle="bodySmall" color="fg.muted">
              {emptyDescription}
            </Text>
          ) : null}
        </Stack>
      </Box>
    );
  }

  const allRowIds = data.map((row) => getRowId(row));
  const allSelected = allRowIds.length > 0 && allRowIds.every((id) => selectedRowIds.includes(id));

  const handleToggleAll = (checked: boolean) => {
    onSelectionChange?.(checked ? allRowIds : []);
  };

  const handleToggleRow = (id: string, checked: boolean) => {
    if (!onSelectionChange) {
      return;
    }
    const next = checked
      ? Array.from(new Set([...selectedRowIds, id]))
      : selectedRowIds.filter((existing) => existing !== id);
    onSelectionChange(next);
  };

  const handleSort = (column: DataTableColumn<T>) => {
    if (!column.sortable || !onSortChange) {
      return;
    }
    const nextOrder: SortDirection = sortBy === column.id && sortOrder === 'asc' ? 'desc' : 'asc';
    onSortChange(column.id, nextOrder);
  };

  return (
    <Box width="full">
      {renderMobileCard ? (
        <Stack gap={3} display={{ base: 'flex', md: 'none' }}>
          {data.map((row) => (
            <Box key={getRowId(row)}>{renderMobileCard(row)}</Box>
          ))}
        </Stack>
      ) : null}

      <Box
        display={renderMobileCard ? { base: 'none', md: 'block' } : 'block'}
        overflowX="auto"
        width="full"
      >
        <Table.Root variant="outline" size="md" interactive>
          {caption ? <Table.Caption>{caption}</Table.Caption> : null}
          <Table.Header>
            <Table.Row>
              {selectable ? (
                <Table.ColumnHeader w="12">
                  <Checkbox.Root
                    checked={allSelected}
                    onCheckedChange={(details) => handleToggleAll(details.checked === true)}
                    aria-label="Select all rows"
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control />
                  </Checkbox.Root>
                </Table.ColumnHeader>
              ) : null}

              {columns.map((column) => {
                const isSorted = sortBy === column.id;
                const SortIcon = !isSorted
                  ? ArrowUpDown
                  : sortOrder === 'asc'
                    ? ArrowUp
                    : ArrowDown;

                return (
                  <Table.ColumnHeader
                    key={column.id}
                    textAlign={column.numeric ? 'end' : 'start'}
                    aria-sort={
                      isSorted ? (sortOrder === 'asc' ? 'ascending' : 'descending') : undefined
                    }
                  >
                    {column.sortable && onSortChange ? (
                      <button
                        type="button"
                        onClick={() => handleSort(column)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.375rem',
                          fontWeight: 'inherit',
                          background: 'transparent',
                          border: 'none',
                          padding: 0,
                          cursor: 'pointer',
                          color: 'inherit',
                        }}
                      >
                        <span>{column.header}</span>
                        <SortIcon
                          size={ICON_SIZES.sm}
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                      </button>
                    ) : (
                      column.header
                    )}
                  </Table.ColumnHeader>
                );
              })}

              {renderRowActions ? (
                <Table.ColumnHeader textAlign="end">{actionsHeader}</Table.ColumnHeader>
              ) : null}
            </Table.Row>
          </Table.Header>

          <Table.Body>
            {data.map((row) => {
              const rowId = getRowId(row);
              const isSelected = selectedRowIds.includes(rowId);

              return (
                <Table.Row key={rowId} data-selected={isSelected ? '' : undefined}>
                  {selectable ? (
                    <Table.Cell>
                      <Checkbox.Root
                        checked={isSelected}
                        onCheckedChange={(details) =>
                          handleToggleRow(rowId, details.checked === true)
                        }
                        aria-label={`Select row ${rowId}`}
                      >
                        <Checkbox.HiddenInput />
                        <Checkbox.Control />
                      </Checkbox.Root>
                    </Table.Cell>
                  ) : null}

                  {columns.map((column) => (
                    <Table.Cell key={column.id} textAlign={column.numeric ? 'end' : 'start'}>
                      {renderDefaultCell(row, column)}
                    </Table.Cell>
                  ))}

                  {renderRowActions ? (
                    <Table.Cell textAlign="end">
                      <HStack justify="flex-end" gap={2}>
                        {renderRowActions(row)}
                      </HStack>
                    </Table.Cell>
                  ) : null}
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table.Root>
      </Box>
    </Box>
  );
}
