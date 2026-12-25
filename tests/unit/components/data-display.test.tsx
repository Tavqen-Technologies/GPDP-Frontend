import { act, fireEvent, render, screen } from '@testing-library/react';
import { LuCircleCheck, LuFileText } from 'react-icons/lu';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ServiceCard } from '@/components/cards/service-card';
import { StatCard } from '@/components/cards/stat-card';
import { DataTable, type DataTableColumn } from '@/components/data-display/data-table';
import { FilterBar } from '@/components/data-display/filter-bar';
import { Pagination } from '@/components/data-display/pagination';
import { SearchBar } from '@/components/data-display/search-bar';
import { StatusBadge } from '@/components/data-display/status-badge';
import { AppProviders } from '@/providers/app-providers';

interface RowItem {
  id: string;
  title: string;
  ward: number;
}

const COLUMNS: DataTableColumn<RowItem>[] = [
  { id: 'id', header: 'ID', accessorKey: 'id' },
  { id: 'title', header: 'विषय', accessorKey: 'title', sortable: true },
  { id: 'ward', header: 'वार्ड', accessorKey: 'ward', numeric: true },
];

describe('Batch 3 Cards & Data Display', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('debounces SearchBar input and supports immediate clear', () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    render(
      <AppProviders>
        <SearchBar label="खोजें" debounceMs={300} onSearch={onSearch} clearLabel="खोज साफ़ करें" />
      </AppProviders>,
    );

    const input = screen.getByRole('searchbox', { name: 'खोजें' });
    fireEvent.change(input, { target: { value: 'नल जल' } });
    expect(onSearch).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(onSearch).toHaveBeenCalledWith('नल जल');

    fireEvent.click(screen.getByRole('button', { name: 'खोज साफ़ करें' }));
    expect(onSearch).toHaveBeenCalledWith('');
  });

  it('renders FilterBar active chips and triggers clear all', () => {
    const onClearAll = vi.fn();
    const onChange = vi.fn();
    render(
      <AppProviders>
        <FilterBar
          filters={[
            {
              id: 'status',
              label: 'स्थिति',
              options: [
                { value: 'PENDING', label: 'लंबित' },
                { value: 'RESOLVED', label: 'निराकृत' },
              ],
            },
          ]}
          values={{ status: 'PENDING' }}
          onChange={onChange}
          onClearAll={onClearAll}
          clearAllLabel="सभी हटाएं"
        />
      </AppProviders>,
    );

    expect(screen.getByText('स्थिति: लंबित')).toBeInTheDocument();
    const clearButtons = screen.getAllByRole('button', { name: 'सभी हटाएं' });
    fireEvent.click(clearButtons[0]!);
    expect(onClearAll).toHaveBeenCalledTimes(1);
  });

  it('renders DataTable empty state and sorting callbacks', () => {
    const onSortChange = vi.fn();
    const { rerender } = render(
      <AppProviders>
        <DataTable
          columns={COLUMNS}
          data={[]}
          getRowId={(r) => r.id}
          emptyTitle="कोई सूचना उपलब्ध नहीं है"
        />
      </AppProviders>,
    );

    expect(screen.getByText('कोई सूचना उपलब्ध नहीं है')).toBeInTheDocument();

    rerender(
      <AppProviders>
        <DataTable
          columns={COLUMNS}
          data={[{ id: '1', title: 'सड़क मरम्मत', ward: 4 }]}
          getRowId={(r) => r.id}
          onSortChange={onSortChange}
        />
      </AppProviders>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'विषय' }));
    expect(onSortChange).toHaveBeenCalledWith('title', 'asc');
  });

  it('handles Pagination boundaries and zero items', () => {
    const onPageChange = vi.fn();
    const { container, rerender } = render(
      <AppProviders>
        <Pagination page={1} totalItems={0} pageSize={10} onPageChange={onPageChange} />
      </AppProviders>,
    );

    expect(container.querySelector('nav')).toBeNull();

    rerender(
      <AppProviders>
        <Pagination page={3} totalItems={25} pageSize={10} onPageChange={onPageChange} />
      </AppProviders>,
    );

    expect(screen.getByText('3 / 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('renders StatusBadge, ServiceCard, and StatCard with Hindi labels', () => {
    render(
      <MemoryRouter>
        <AppProviders>
          <StatusBadge
            variant="success"
            label="समस्या का समाधान हो गया है"
            icon={<LuCircleCheck size={16} />}
          />
          <ServiceCard
            title="शिकायत दर्ज करें"
            description="अपनी शिकायत ऑनलाइन दर्ज करें"
            icon={<LuFileText size={24} />}
            actionLabel="आगे बढ़ें"
            href="/complaints/new"
          />
          <StatCard title="कुल वार्ड" value={12} trend="up" percentage="+2%" />
        </AppProviders>
      </MemoryRouter>,
    );

    expect(screen.getByText('समस्या का समाधान हो गया है')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /आगे बढ़ें/i })).toHaveAttribute('href', '/complaints/new');
    expect(screen.getByText('12')).toBeInTheDocument();
  });
});
