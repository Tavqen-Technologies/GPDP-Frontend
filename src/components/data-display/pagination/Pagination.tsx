import { Flex, HStack, Text } from '@chakra-ui/react';
import { LuChevronLeft, LuChevronRight, LuChevronsLeft, LuChevronsRight } from 'react-icons/lu';
import { SelectField } from '@/components/forms/select-field';
import { AppIconButton } from '@/components/ui/icon-button';
import { APP_CONFIG } from '@/config/app.config';
import { ICON_SIZES, ICON_STROKE_WIDTH } from '@/theme';
import type { PaginationProps } from './Pagination.types';

const DEFAULT_PAGE_SIZES = [10, 20, 50] as const;

/**
 * Canonical pagination component shared across tables and lists.
 * Handles zero records, single page, invalid page clamping, and compact mobile rendering.
 */
export function Pagination({
  page,
  totalItems,
  pageSize = APP_CONFIG.defaultPaginationSize,
  pageSizeOptions = DEFAULT_PAGE_SIZES,
  onPageChange,
  onPageSizeChange,
  loading = false,
  disabled = false,
  labels,
}: PaginationProps) {
  const safeTotal = Math.max(0, totalItems);
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(safeTotal / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const isBlocked = disabled || loading;

  if (safeTotal === 0) {
    return null;
  }

  const startItem = (currentPage - 1) * safePageSize + 1;
  const endItem = Math.min(safeTotal, currentPage * safePageSize);
  const canGoPrev = currentPage > 1 && !isBlocked;
  const canGoNext = currentPage < totalPages && !isBlocked;

  return (
    <Flex
      as="nav"
      aria-label="Pagination"
      direction={{ base: 'column', sm: 'row' }}
      align={{ base: 'stretch', sm: 'center' }}
      justify="space-between"
      gap={3}
      width="full"
    >
      <Text textStyle="bodySmall" color="fg.muted">
        {labels?.summary ?? `${startItem}–${endItem} / ${safeTotal}`}
      </Text>

      <Flex align="center" justify="space-between" gap={3} flexWrap="wrap">
        {onPageSizeChange ? (
          <HStack gap={2} align="center">
            <Text textStyle="caption" color="fg.muted" whiteSpace="nowrap">
              {labels?.perPage ?? 'Per page'}
            </Text>
            <SelectField
              aria-label={labels?.perPage ?? 'Items per page'}
              size="sm"
              value={String(safePageSize)}
              disabled={isBlocked}
              options={pageSizeOptions.map((sz) => ({
                value: String(sz),
                label: String(sz),
              }))}
              onChange={(val) => {
                const parsed = Number(val);
                if (Number.isFinite(parsed) && parsed > 0) {
                  onPageSizeChange(parsed);
                }
              }}
            />
          </HStack>
        ) : null}

        <HStack gap={1.5}>
          <AppIconButton
            aria-label={labels?.first ?? 'First page'}
            variant="outline"
            size="sm"
            disabled={!canGoPrev}
            icon={<LuChevronsLeft size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={() => onPageChange(1)}
          />
          <AppIconButton
            aria-label={labels?.previous ?? 'Previous page'}
            variant="outline"
            size="sm"
            disabled={!canGoPrev}
            icon={<LuChevronLeft size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={() => onPageChange(currentPage - 1)}
          />

          <Text textStyle="bodySmall" fontWeight="semibold" px={2} whiteSpace="nowrap">
            {currentPage} / {totalPages}
          </Text>

          <AppIconButton
            aria-label={labels?.next ?? 'Next page'}
            variant="outline"
            size="sm"
            disabled={!canGoNext}
            icon={<LuChevronRight size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={() => onPageChange(currentPage + 1)}
          />
          <AppIconButton
            aria-label={labels?.last ?? 'Last page'}
            variant="outline"
            size="sm"
            disabled={!canGoNext}
            icon={<LuChevronsRight size={ICON_SIZES.sm} strokeWidth={ICON_STROKE_WIDTH} />}
            onClick={() => onPageChange(totalPages)}
          />
        </HStack>
      </Flex>
    </Flex>
  );
}
