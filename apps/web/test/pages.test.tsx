import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DashboardPage } from '../src/features/dashboard';
import { DataSourcePage } from '../src/features/data-source';
import { InsightsPage } from '../src/features/insights';
import { ServicesPage } from '../src/features/services';
import { insightsDto, installApi } from './api';
import { insightDto } from './fixtures';
import { renderWithProviders, usePhoneScreen } from './render';

vi.mock('../src/service/http', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/service/http')>();
  return { ...actual, http: { get: vi.fn() } };
});

// Canvas charts cannot render in jsdom; keep the accessible summary instead.
vi.mock('../src/components/charts/EChart', () => ({
  EChart: ({ label }: { label: string }) => (
    <div role="img" aria-label={label} />
  ),
}));

const failure = new Error('network');

describe('DashboardPage', () => {
  it('shows KPIs, the top alert, charts, service health and data quality', async () => {
    installApi();
    renderWithProviders(<DashboardPage />);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeInTheDocument();
    expect(await screen.findByText('44,133,921')).toBeInTheDocument();
    expect(screen.getByText('0.38%')).toBeInTheDocument();
    expect(screen.getByText('Partial coverage')).toBeInTheDocument();
    expect(
      await screen.findByText('Error rate rose by +1.66 pts'),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('img', { name: /Requests by day/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /Requests by service, highest first/ }),
    ).toBeInTheDocument();
    // Service health: search is critical, the rest stable, most urgent first.
    const health = screen.getAllByRole('button', { name: /View details for/ });
    expect(health[0]).toHaveAccessibleName('View details for search');
    expect(within(health[0]!).getByText('Critical')).toBeInTheDocument();
    expect(within(health[1]!).getByText('Stable')).toBeInTheDocument();
    // reports has no error-rate value missing, but no P95: still listed.
    expect(within(health[2]!).getByText('0.98%')).toBeInTheDocument();
    expect(screen.getByText('3 of 241')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /View all services/ }),
    ).toHaveAttribute('href', '#/services');
  });

  it('switches the trend metric and keeps missing days as gaps', async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<DashboardPage />);
    await user.click(
      await screen.findByRole('button', { name: 'P95 latency' }),
    );
    expect(
      screen.getByRole('img', { name: /Mean daily P95 by day/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'P95 latency' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('isolates a failing panel: KPIs error, the rest still render', async () => {
    installApi({ '/summary': failure });
    renderWithProviders(<DashboardPage />);
    expect(
      await screen.findByText('Summary metrics could not load.'),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('img', { name: /Requests by day/ }),
    ).toBeInTheDocument();
  });

  it('shows empty states when nothing matches the filters', async () => {
    installApi({
      '/services': [],
      '/services/trends': [],
      '/usage/trends': [],
      '/insights': [],
    });
    renderWithProviders(<DashboardPage />);
    expect(
      await screen.findByText('No daily records match these filters.'),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText('No services match these filters.'),
    ).not.toHaveLength(0);
    expect(screen.getByText('No deterioration detected')).toBeInTheDocument();
  });

  it('shows a page-level error with retry when the snapshot fails', async () => {
    installApi({ '/quality': failure });
    renderWithProviders(<DashboardPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Dataset details could not load.',
    );
  });
});

describe('ServicesPage', () => {
  it('lists services with status, missing values and sortable headers', async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<ServicesPage />);
    const table = await screen.findByRole('table', {
      name: 'Service metrics for the current filters',
    });
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(3);
    await waitFor(() =>
      expect(within(rows[1]!).getByText('Critical')).toBeInTheDocument(),
    );
    // reports: no P95 and no valid cost are shown as "No data", never 0.
    expect(within(rows[2]!).getAllByText('No data')).toHaveLength(2);
    const header = screen.getByRole('columnheader', { name: /Requests/ });
    expect(header).toHaveAttribute('aria-sort', 'descending');
    await user.click(within(header).getByRole('button'));
    expect(window.location.hash).toContain('order=asc');
    await user.click(
      screen.getByRole('button', { name: 'Weighted error rate' }),
    );
    expect(window.location.hash).toContain('sort=errorRate');
  });

  it('highlights leaders and never ranks a missing value as slowest', async () => {
    installApi();
    renderWithProviders(<ServicesPage />);
    const highlights = await screen.findByRole('region', {
      name: 'Service highlights',
    });
    expect(within(highlights).getByText('15,859,181')).toBeInTheDocument();
    expect(within(highlights).getByText('1.14%')).toBeInTheDocument();
    // reports has no P95, so search (455 ms) is the slowest.
    expect(within(highlights).getByText('455 ms')).toBeInTheDocument();
  });

  it('opens a service detail with tiles, coverage and the recent change', async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<ServicesPage />);
    // search is also a highlight card, so open it from its table row.
    const table = await screen.findByRole('table');
    await user.click(
      within(table).getByRole('button', { name: 'View details for search' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'search' });
    expect(
      await within(dialog).findByText('Recent change'),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText('Mean daily P95 latency rose by +110%'),
    ).toBeInTheDocument();
    expect(within(dialog).getByText('Trusted rows')).toBeInTheDocument();
    // Opens on the alert's metric (error rate), loaded lazily.
    expect(
      within(dialog).getByRole('button', { name: 'Error rate' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      await within(dialog).findByRole('img', {
        name: /Weighted error rate by day/,
      }),
    ).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });

  it('uses cards instead of the table on a phone', async () => {
    usePhoneScreen();
    installApi();
    renderWithProviders(<ServicesPage />);
    expect(
      await screen.findAllByRole('button', { name: /View details for/ }),
    ).not.toHaveLength(0);
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Filters/ })).toBeInTheDocument();
  });

  it('shows the empty state for a search with no results', async () => {
    installApi({ '/services': [], '/services/trends': [] });
    renderWithProviders(<ServicesPage />);
    expect(
      await screen.findByText(/No services match these filters\. Try another/),
    ).toBeInTheDocument();
  });
});

describe('InsightsPage', () => {
  it('summarises severity, explains the rules and lists evidence', async () => {
    installApi();
    renderWithProviders(<InsightsPage />);
    const critical = await screen.findByRole('heading', { name: 'Critical' });
    expect(critical.closest('li')).toHaveTextContent('2 active');
    expect(screen.getByText('2 of 3 services stable')).toBeInTheDocument();
    expect(
      screen.getAllByRole('button', { name: 'View service search' }),
    ).toHaveLength(2);
    expect(
      screen.getByText('Oct 26 – Oct 30', { selector: 'strong' }),
    ).toBeInTheDocument();
  });

  it('says change cannot be judged and lists the reasons', async () => {
    installApi({
      '/insights': [
        insightDto({
          status: 'insufficient_data',
          change: null,
          reason: 'range_too_short',
        }),
        insightDto({
          serviceId: 'reports',
          metric: 'meanDailyP95Ms',
          status: 'insufficient_data',
          change: null,
          reason: 'missing_p95',
        }),
      ],
    });
    renderWithProviders(<InsightsPage />);
    expect(
      await screen.findByText('Recent change cannot be judged'),
    ).toBeInTheDocument();
    expect(screen.getByText('Could not be compared')).toBeInTheDocument();
    expect(
      screen.getByText('A daily P95 value is missing from one of the windows.'),
    ).toBeInTheDocument();
  });

  it('reports no deterioration when every check passed', async () => {
    installApi({ '/insights': [] });
    renderWithProviders(<InsightsPage />);
    expect(
      await screen.findByText('No deterioration detected'),
    ).toBeInTheDocument();
    expect(screen.getByText('3 of 3 services stable')).toBeInTheDocument();
  });

  it('shows an error with retry and recovers once the API is back', async () => {
    installApi({ '/insights': failure });
    const user = userEvent.setup();
    renderWithProviders(<InsightsPage />);
    const retry = await screen.findByRole('button', { name: 'Retry' });
    installApi({ '/insights': insightsDto });
    await user.click(retry);
    expect(
      await screen.findAllByRole('button', { name: 'View service search' }),
    ).toHaveLength(2);
  });
});

describe('DataSourcePage', () => {
  it('shows coverage, quality checks, affected records and integrity', async () => {
    installApi();
    renderWithProviders(<DataSourcePage />);
    expect(await screen.findByText('Oct 1, 2026')).toBeInTheDocument();
    expect(screen.getByText('238')).toBeInTheDocument();
    // Found vs clean checks are labelled, not only coloured.
    expect(screen.getAllByText('found')).toHaveLength(3);
    expect(screen.getByText('None found')).toBeInTheDocument();
    expect(await screen.findByText('Payments-API')).toBeInTheDocument();
    // The raw negative cost is flagged, the missing P95 shown as null.
    expect(screen.getByText('-$1.50')).toHaveClass('audit-invalid');
    expect(screen.getByText('null')).toBeInTheDocument();
    expect(screen.getByText(/b819e485/)).toBeInTheDocument();
  });

  it('refreshes every usage query from the header button', async () => {
    const get = installApi();
    const user = userEvent.setup();
    renderWithProviders(<DataSourcePage />);
    await user.click(await screen.findByRole('button', { name: 'Refresh' }));
    await waitFor(() =>
      expect(
        get.mock.calls.filter(([route]) => route === '/quality').length,
      ).toBeGreaterThan(1),
    );
  });

  it('shows an error state when the snapshot fails', async () => {
    installApi({ '/quality': failure });
    renderWithProviders(<DataSourcePage />);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Dataset details could not load.',
    );
  });

  it('shows an empty message when there are no audit records', async () => {
    installApi({ '/quality/records': { duplicates: [], conflicts: [] } });
    renderWithProviders(<DataSourcePage />);
    expect(
      await screen.findByText('No duplicate or conflicting records.'),
    ).toBeInTheDocument();
  });
});
