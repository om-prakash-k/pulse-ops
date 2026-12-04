import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Sparkline } from '../src/components/charts/Sparkline';
import { Filters } from '../src/components/filters/Filters';
import { InsightEvidence } from '../src/components/insights/InsightEvidence';
import { StatusBadge } from '../src/components/insights/StatusBadge';
import { DEFAULT_FILTER_STATE } from '../src/hooks/useDashboardFilters';
import { Attention } from '../src/features/dashboard/Attention';
import { http } from '../src/service/http';
import { filters, insightDto, insightModel, meta } from './fixtures';

vi.mock('../src/service/http', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/service/http')>();
  return { ...actual, http: { get: vi.fn() } };
});

const withQueryClient = (ui: ReactNode) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      {ui}
    </QueryClientProvider>,
  );

describe('StatusBadge', () => {
  it('shows status as text, never colour alone', () => {
    render(<StatusBadge status="insufficient_data" />);
    expect(screen.getByText('Not enough data')).toHaveClass(
      'status-badge--insufficient_data',
    );
  });

  it('explains what "Stable" checked', () => {
    render(<StatusBadge status="stable" />);
    expect(screen.getByText('Stable')).toHaveAttribute(
      'title',
      expect.stringContaining('last 5 days'),
    );
  });
});

describe('InsightEvidence', () => {
  it('shows current vs baseline, change, windows and thresholds', () => {
    render(<InsightEvidence insight={insightModel()} />);
    expect(screen.getByText('2.95%')).toBeInTheDocument();
    expect(screen.getByText('1.28%')).toBeInTheDocument();
    expect(screen.getByText('+1.66 pts')).toBeInTheDocument();
    expect(screen.getByText('Oct 26 – Oct 30')).toBeInTheDocument();
    expect(
      screen.getByText('Warning from +0.5 pts, critical from +1 pts.'),
    ).toBeInTheDocument();
  });

  it('explains why a metric could not be compared', () => {
    render(
      <InsightEvidence
        insight={insightModel({
          status: 'insufficient_data',
          change: null,
          reason: 'range_too_short',
        })}
      />,
    );
    expect(screen.getByText(/at least 10 days/)).toBeInTheDocument();
  });
});

describe('Sparkline', () => {
  it('draws nothing with fewer than two measured points', () => {
    const { container } = render(<Sparkline values={[1, null]} color="red" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('breaks the line at a missing value instead of drawing zero', () => {
    const { container } = render(
      <Sparkline values={[1, 2, null, 3, 4]} color="red" />,
    );
    expect(container.querySelectorAll('polyline')).toHaveLength(2);
  });
});

describe('Attention', () => {
  const get = vi.mocked(http.get);

  it('leads with the most urgent alert and counts the rest', async () => {
    get.mockResolvedValue({
      data: {
        data: [
          insightDto(),
          insightDto({ metric: 'meanDailyP95Ms', change: 110 }),
        ],
        meta,
      },
    });
    withQueryClient(<Attention filters={filters} />);
    expect(await screen.findByText('Attention needed')).toBeInTheDocument();
    expect(
      screen.getByText('Error rate rose by +1.66 pts'),
    ).toBeInTheDocument();
    expect(screen.getByText(/\+1 more alert/)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'View service search' }),
    ).toBeInTheDocument();
  });

  it('says the change cannot be judged rather than "all clear"', async () => {
    get.mockResolvedValue({
      data: {
        data: [
          insightDto({
            status: 'insufficient_data',
            change: null,
            reason: 'range_too_short',
          }),
        ],
        meta,
      },
    });
    withQueryClient(<Attention filters={filters} />);
    expect(
      await screen.findByText('Recent change cannot be judged'),
    ).toBeInTheDocument();
  });

  it('reports no deterioration when every check passed', async () => {
    get.mockResolvedValue({ data: { data: [], meta } });
    withQueryClient(<Attention filters={filters} />);
    expect(
      await screen.findByText('No deterioration detected'),
    ).toBeInTheDocument();
  });

  it('shows an error with retry when the API fails', async () => {
    // Every test sets its own response, so no `mockReset` is used: resetting
    // made Vitest report this handled rejection as a test failure.
    get.mockImplementation(async () => {
      throw new Error('network');
    });
    withQueryClient(<Attention filters={filters} />);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Insights could not load.',
    );
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });
});

describe('Filters', () => {
  const renderFilters = () =>
    render(
      <Filters
        state={DEFAULT_FILTER_STATE}
        filters={filters}
        serviceIds={['auth-api', 'search']}
        bounds={{ from: new Date('2026-10-01'), to: new Date('2026-10-30') }}
        sortable
      />,
    );

  it('debounces search into the URL', async () => {
    const user = userEvent.setup();
    renderFilters();
    await user.type(
      screen.getByRole('searchbox', { name: 'Search services or regions' }),
      'pay',
    );
    // Not written on every keystroke...
    expect(window.location.hash).not.toContain('q=');
    // ...only once typing pauses.
    await waitFor(() => expect(window.location.hash).toContain('q=pay'));
  });

  it('updates the URL when a service is chosen', async () => {
    const user = userEvent.setup();
    renderFilters();
    await user.selectOptions(screen.getAllByRole('combobox')[0]!, 'search');
    expect(window.location.hash).toContain('service=search');
  });
});
