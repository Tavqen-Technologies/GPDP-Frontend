export interface PaginationProps {
  page: number;
  totalItems: number;
  pageSize: number;
  pageSizeOptions?: readonly number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  loading?: boolean;
  disabled?: boolean;
  labels?: {
    previous?: string;
    next?: string;
    first?: string;
    last?: string;
    perPage?: string;
    summary?: string;
  };
}
