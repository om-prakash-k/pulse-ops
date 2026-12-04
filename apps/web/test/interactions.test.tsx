import {
  act,
  renderHook,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Filters } from '../src/components/filters/Filters';
import {
  DEFAULT_FILTER_STATE,
  type DashboardFilterState,
} from '../src/hooks/useDashboardFilters';
import { useUsageFilters } from '../src/hooks/useUsageFilters';
import { Toast } from '../src/shared/ui';
import { installApi } from './api';
import { filters } from './fixtures';
import { renderWithProviders, usePhoneScreen } from './render';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

vi.mock('../src/service/http', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/service/http')>();
  return { ...actual, http: { get: vi.fn() } };
});

const renderFilters = (
  state: Partial<DashboardFilterState> = {},
  sortable = true,
) =>
  render(
    <Filters
      state={{ ...DEFAULT_FILTER_STATE, ...state }}
      filters={filters}
      serviceIds={['auth-api', 'search']}
      bounds={{ from: new Date('2026-10-01'), to: new Date('2026-10-30') }}
      sortable={sortable}
    />,
  );

describe('Filters edge cases', () => {
  it('shows one removable chip per active filter', async () => {
    window.history.replaceState(
      null,
      '',
      '/#/services?service=search&range=7d&q=pay&sort=errorRate',
    );
    const user = userEvent.setup();
    renderFilters({
      service: 'search',
      range: '7d',
      search: 'pay',
      sortBy: 'errorRate',
    });
    const chips = screen.getByRole('list', { name: 'Active filters' });
    expect(within(chips).getAllByRole('button')).toHaveLength(4);
    await user.click(
      screen.getByRole('button', { name: 'Remove filter: Service: search' }),
    );
    expect(window.location.hash).not.toContain('service=');
    await user.click(
      screen.getByRole('button', { name: /Remove filter: Last 7 days/ }),
    );
    expect(window.location.hash).not.toContain('range=');
  });

  it('resets every filter at once', async () => {
    window.history.replaceState(null, '', '/#/services?range=14d&q=x');
    const user = userEvent.setup();
    renderFilters({ range: '14d', search: 'x' });
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(window.location.hash).toBe('#/services');
  });

  it('disables reset when nothing is filtered', () => {
    renderFilters();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled();
  });

  it('rejects an end date before the start date in a custom range', async () => {
    window.history.replaceState(null, '', '/#/dashboard?range=custom');
    const user = userEvent.setup();
    renderFilters({ range: 'custom' });
    const [from, to] = screen.getAllByDisplayValue(/2026-10-/);
    await user.clear(to!);
    await user.type(to!, '2026-09-30');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'End date must be on or after the start date.',
    );
    expect(window.location.hash).not.toContain('to=2026-09-30');
    expect(from).toHaveAttribute('aria-invalid', 'true');
  });

  it('toggles the sort direction', async () => {
    const user = userEvent.setup();
    renderFilters();
    await user.click(screen.getByRole('button', { name: 'Sort ascending' }));
    expect(window.location.hash).toContain('order=asc');
  });

  it('hides sort controls on pages without a service list', () => {
    renderFilters({}, false);
    expect(
      screen.queryByRole('button', { name: 'Sort ascending' }),
    ).not.toBeInTheDocument();
  });

  it('moves filters into a sheet with an active-count badge on a phone', async () => {
    usePhoneScreen();
    const user = userEvent.setup();
    renderFilters({ service: 'search', range: '7d' });
    const trigger = screen.getByRole('button', { name: /Filters/ });
    expect(trigger).toHaveTextContent('2');
    await user.click(trigger);
    const sheet = await screen.findByRole('dialog', { name: 'Filters' });
    expect(within(sheet).getByText('Service')).toBeInTheDocument();
    await user.click(within(sheet).getByRole('button', { name: 'Done' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });

  it('clears search from the clear button', async () => {
    window.history.replaceState(null, '', '/#/dashboard?q=pay');
    const user = userEvent.setup();
    renderFilters({ search: 'pay' });
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(window.location.hash).toBe('#/dashboard');
  });
});

describe('useUsageFilters', () => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      {children}
    </QueryClientProvider>
  );

  it.each([
    ['', { from: '2026-10-01', to: '2026-10-30' }],
    ['range=7d', { from: '2026-10-24', to: '2026-10-30' }],
    ['range=14d', { from: '2026-10-17', to: '2026-10-30' }],
    // Custom ranges are clamped to the snapshot.
    [
      'range=custom&from=2026-09-01&to=2026-12-31',
      { from: '2026-10-01', to: '2026-10-30' },
    ],
    // An inverted custom range falls back to the 30-day preset.
    [
      'range=custom&from=2026-10-20&to=2026-10-10',
      { from: '2026-10-01', to: '2026-10-30' },
    ],
  ])('resolves "%s" against the snapshot', async (query, expected) => {
    installApi();
    window.history.replaceState(null, '', `/#/dashboard?${query}`);
    const { result } = renderHook(() => useUsageFilters(), { wrapper });
    await waitFor(() => expect(result.current.filters).toMatchObject(expected));
  });

  it('keeps a known service and drops an unknown one only after the list loads', async () => {
    installApi();
    window.history.replaceState(null, '', '/#/services?service=search');
    const { result } = renderHook(() => useUsageFilters(), { wrapper });
    await waitFor(() => expect(result.current.filters?.service).toBe('search'));

    window.history.replaceState(null, '', '/#/services?service=nope');
    const unknown = renderHook(() => useUsageFilters(), { wrapper });
    await waitFor(() => expect(window.location.hash).toBe('#/services'));
    expect(unknown.result.current.filters?.service ?? null).toBeNull();
  });

  it('exposes the snapshot error so the page can offer a retry', async () => {
    installApi({ '/quality': new Error('down') });
    const { result } = renderHook(() => useUsageFilters(), { wrapper });
    await waitFor(() =>
      expect(result.current.error?.message).toBe(
        'Dataset details could not load.',
      ),
    );
    expect(result.current.filters).toBeNull();
    act(() => result.current.retry());
  });
});

describe('Toast', () => {
  it('announces a message and hides it after 8 seconds', () => {
    vi.useFakeTimers();
    try {
      renderWithProviders(<Toast message="Refresh failed." />);
      expect(screen.getByRole('status')).toHaveTextContent('Refresh failed.');
      act(() => vi.advanceTimersByTime(8_000));
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
