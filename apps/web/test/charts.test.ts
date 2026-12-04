import { describe, expect, it } from 'vitest';
import {
  buildTrendOption,
  describeTrend,
} from '../src/components/charts/TrendChart/options';
import { withAlpha } from '../src/components/charts/theme';
import {
  buildComparisonOption,
  describeComparison,
} from '../src/features/dashboard/ServiceComparison/options';
import type {
  DailyUsageModel,
  ServiceUsageModel,
} from '../src/models/usageModel';
import { metrics } from './fixtures';

const days: DailyUsageModel[] = [21, 22, 23, 24].map((d, i) => ({
  ...metrics,
  date: new Date(`2026-10-${d}`),
  requests: [10, 40, 20, 30][i]!,
  meanDailyP95Ms: i === 2 ? null : 100 + i,
}));

const series = (option: ReturnType<typeof buildTrendOption>) => {
  const [first] = Array.isArray(option.series)
    ? option.series
    : [option.series];
  return first as { data: unknown[]; markArea?: { data: unknown[] } };
};

/** Calls an ECharts tooltip formatter the way ECharts does. */
const tooltip = (
  option: ReturnType<typeof buildTrendOption>,
  dataIndex: number,
) => {
  const { formatter } = option.tooltip as {
    formatter: (params: unknown) => string;
  };
  return formatter([{ dataIndex }]);
};

describe.concurrent('trend chart option', () => {
  it('keeps missing values as gaps and starts the axis at zero', () => {
    const option = buildTrendOption(days, 'meanDailyP95Ms');
    expect(series(option).data).toEqual([100, 101, null, 103]);
    expect(option.yAxis).toMatchObject({ min: 0 });
  });

  it('shades both insight windows that fall inside the plotted days', () => {
    const option = buildTrendOption(days, 'requests', {
      baseline: { from: new Date('2026-10-21'), to: new Date('2026-10-22') },
      current: { from: new Date('2026-10-23'), to: new Date('2026-10-24') },
    });
    expect(series(option).markArea?.data).toHaveLength(2);
  });

  it('skips a window outside the plotted days', () => {
    const option = buildTrendOption(days, 'requests', {
      baseline: { from: new Date('2026-10-01'), to: new Date('2026-10-05') },
      current: { from: new Date('2026-10-23'), to: new Date('2026-10-24') },
    });
    expect(series(option).markArea?.data).toHaveLength(1);
    const none = buildTrendOption(days, 'requests', {
      baseline: { from: new Date('2026-09-01'), to: new Date('2026-09-05') },
      current: { from: new Date('2026-09-06'), to: new Date('2026-09-10') },
    });
    expect(series(none).markArea).toBeUndefined();
  });

  it('formats tooltips, with coverage for P95 and "No data" for gaps', () => {
    const option = buildTrendOption(days, 'meanDailyP95Ms');
    expect(tooltip(option, 0)).toContain('100 ms');
    expect(tooltip(option, 0)).toContain('P95 coverage');
    expect(tooltip(option, 2)).toContain('No data');
    expect(tooltip(option, 99)).toBe('');
  });

  it('describes the range and extremes for screen readers', () => {
    expect(describeTrend(days, 'requests')).toBe(
      'Requests by day, Oct 21, 2026 to Oct 24, 2026. Highest 40 on Oct 22; Lowest 10 on Oct 21.',
    );
    const empty = days.map((day) => ({ ...day, meanDailyP95Ms: null }));
    expect(describeTrend(empty, 'meanDailyP95Ms')).toContain(
      'No measured values in this range.',
    );
    expect(describeTrend([], 'requests')).toBe(
      'No daily records match these filters.',
    );
  });
});

describe.concurrent('comparison chart option', () => {
  const services: ServiceUsageModel[] = [
    { ...metrics, serviceId: 'web-gateway', requests: 900 },
    { ...metrics, serviceId: 'search', requests: 300 },
  ];

  it('lists services top-down with their values', () => {
    const option = buildComparisonOption(services, 'requests');
    expect(option.yAxis).toMatchObject({
      inverse: true,
      data: ['web-gateway', 'search'],
    });
    const { formatter } = option.tooltip as {
      formatter: (params: unknown) => string;
    };
    expect(formatter({ dataIndex: 1 })).toContain('search');
    expect(formatter({ dataIndex: 7 })).toBe('');
  });

  it('describes the ranking and names services with no data', () => {
    expect(describeComparison(services, ['reports'], 'requests')).toBe(
      'Requests by service, highest first: web-gateway 900, search 300. No data for reports.',
    );
  });
});

describe.concurrent('chart colours', () => {
  it('converts tokens to rgba that the canvas renderer can parse', () => {
    expect(withAlpha('#42d9f5', 0.5)).toBe('rgba(66, 217, 245, 0.5)');
    // Anything that is not hex is passed through unchanged.
    expect(withAlpha('red', 0.5)).toBe('red');
  });
});
