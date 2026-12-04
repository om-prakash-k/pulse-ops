import type {
  DailyUsage,
  QualityRecords,
  QualitySummary,
  ServiceTrend,
  ServiceUsage,
  UsageInsight,
  UsageMetrics,
} from '@pulseops/contracts';
import { vi } from 'vitest';
import { http } from '../src/service/http';
import { day, insightDto, meta, metrics } from './fixtures';

/** Ten days so the default 30-day preset covers them. */
export const trendDays: DailyUsage[] = Array.from({ length: 10 }, (_, i) =>
  day(`2026-10-${String(21 + i).padStart(2, '0')}`, {
    requests: 1_000_000 + i * 50_000,
    // One missing P95 day: the chart must show a gap, not zero.
    meanDailyP95Ms: i === 3 ? null : 250 + i * 20,
    p95Count: i === 3 ? 0 : 8,
  }),
);

const service = (
  serviceId: string,
  overrides: Partial<UsageMetrics> = {},
): ServiceUsage => ({
  serviceId,
  ...metrics,
  recordCount: 30,
  p95Count: 30,
  validCostCount: 30,
  ...overrides,
});

export const servicesDto: ServiceUsage[] = [
  service('web-gateway', {
    requests: 15_859_181,
    errorRate: 0.1,
    meanDailyP95Ms: 45,
  }),
  service('search', {
    requests: 6_930_654,
    errorRate: 1.14,
    meanDailyP95Ms: 455,
    validCostCount: 29,
  }),
  // Edge case: nothing measured for latency or cost.
  service('reports', {
    requests: 318_140,
    errorRate: 0.98,
    meanDailyP95Ms: null,
    costUsd: null,
    p95Count: 0,
    validCostCount: 0,
  }),
];

export const serviceTrendsDto: ServiceTrend[] = servicesDto.map(
  ({ serviceId }) => ({ serviceId, days: trendDays }),
);

export const insightsDto: UsageInsight[] = [
  insightDto(),
  insightDto({
    metric: 'meanDailyP95Ms',
    current: 1_186.6,
    baseline: 566,
    change: 109.646,
    threshold: { warning: 25, critical: 50 },
  }),
];

export const qualityDto: QualitySummary = {
  from: '2026-10-01',
  to: '2026-10-30',
  dateCount: 30,
  rawRecordCount: 241,
  excludedRecordCount: 3,
  exactDuplicateCount: 1,
  conflictGroupCount: 1,
  missingP95Count: 2,
  invalidCostCount: 0,
  sha256: 'b819e48538d09905f4a7a8b7c9cafab2da390ae0dc642480c698ec87220412c3',
  loadedAt: '2026-12-05T01:43:00.000Z',
};

export const recordsDto: QualityRecords = {
  duplicates: [
    {
      date: '2026-10-12',
      service: 'payments-api',
      region: 'ap-south-1',
      requests: 80_000,
      errors: 300,
      p95_ms: 170,
      cost_usd: 77.4,
    },
  ],
  conflicts: [
    {
      date: '2026-10-19',
      serviceId: 'payments-api',
      records: [
        {
          date: '2026-10-19',
          service: 'Payments-API',
          region: 'ap-south-1',
          requests: 588_035,
          errors: 737,
          p95_ms: null,
          cost_usd: -1.5,
        },
      ],
    },
  ],
};

/** Responses by API route; a value of `Error` makes that route fail. */
export type ApiResponses = Record<string, unknown>;

export const defaultResponses = (): ApiResponses => ({
  '/quality': qualityDto,
  '/quality/records': recordsDto,
  '/summary': metrics,
  '/usage/trends': trendDays,
  '/services': servicesDto,
  '/services/trends': serviceTrendsDto,
  '/insights': insightsDto,
});

/**
 * Routes the mocked `http.get` to fixture payloads in the API envelope.
 * Pass overrides to change one route, or an `Error` to make it fail.
 */
export const installApi = (overrides: ApiResponses = {}) => {
  const responses = { ...defaultResponses(), ...overrides };
  const get = vi.mocked(http.get);
  get.mockImplementation(async (route: string) => {
    const payload = responses[route];
    if (payload instanceof Error) throw payload;
    if (payload === undefined) throw new Error(`No fixture for ${route}`);
    return {
      data: route.startsWith('/quality')
        ? { data: payload }
        : { data: payload, meta },
    };
  });
  return get;
};
