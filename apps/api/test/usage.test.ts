import type {
  DailyUsage,
  QualityRecords,
  QualitySummary,
  ServiceTrend,
  ServiceUsage,
  UsageInsight,
  UsageMetrics,
  UsageResponse,
} from '@pulseops/contracts';
import { once } from 'node:events';
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../src/app.ts';

describe('usage analytics over HTTP', () => {
  let server: Server;
  let base: string;

  beforeAll(async () => {
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const address = server.address();
    if (!address || typeof address === 'string')
      throw new Error('Expected a TCP listener.');
    base = `http://127.0.0.1:${address.port}/api/v1`;
  });

  afterAll(async () => {
    await server?.[Symbol.asyncDispose]();
  });

  const get = async <T>(path: string): Promise<UsageResponse<T>> => {
    const response = await fetch(base + path);
    expect(response.status).toBe(200);
    return (await response.json()) as UsageResponse<T>;
  };

  it('reconciles the full-source summary and quality audit', async () => {
    const { data, meta } = await get<UsageMetrics>('/summary');
    expect(data).toMatchObject({
      requests: 44133921,
      errors: 167073,
      recordCount: 238,
      p95Count: 236,
      validCostCount: 237,
      costUsd: 16616.27,
    });
    expect(data.errorRate).toBeCloseTo(0.378559, 6);
    expect(data.meanDailyP95Ms).toBeCloseTo(296.394, 3);
    expect(meta.excludedRecordCount).toBe(3);
    const quality = await get<QualitySummary>('/quality');
    expect(quality.data).toMatchObject({
      rawRecordCount: 241,
      exactDuplicateCount: 1,
      conflictGroupCount: 1,
      excludedRecordCount: 3,
      missingP95Count: 2,
      invalidCostCount: 1,
    });
    expect(quality.data).not.toHaveProperty('duplicates');
    expect(quality.data).not.toHaveProperty('conflicts');
    const records = await get<QualityRecords>('/quality/records');
    expect(records.data).toMatchObject({
      duplicates: [{ date: '2026-10-12', service: 'payments-api' }],
      conflicts: [
        {
          date: '2026-10-19',
          serviceId: 'payments-api',
          records: [{ service: 'payments-api' }, { service: 'Payments-API' }],
        },
      ],
    });
  });

  it('returns one date-ordered series per service that matches the daily trend', async () => {
    const query = '?from=2026-10-01&to=2026-10-07';
    const { data: series } = await get<ServiceTrend[]>(
      '/services/trends' + query,
    );
    expect(series.map(({ serviceId }) => serviceId)).toEqual([
      'auth-api',
      'ledger',
      'media-resize',
      'notifications',
      'payments-api',
      'reports',
      'search',
      'web-gateway',
    ]);
    const { data: search } = await get<DailyUsage[]>(
      '/usage/trends?service=search&from=2026-10-01&to=2026-10-07',
    );
    expect(
      series.find(({ serviceId }) => serviceId === 'search')?.days,
    ).toEqual(search);
    const { data: filtered } = await get<ServiceTrend[]>(
      '/services/trends?search=ledger',
    );
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.days).toHaveLength(30);
  });

  it('applies inclusive dates and search consistently and preserves missing measurements', async () => {
    const query =
      '?from=2026-10-09&to=2026-10-09&search=SEARCH&region=ap-southeast-1';
    const summary = await get<UsageMetrics>('/summary' + query);
    const trends = await get<DailyUsage[]>('/usage/trends' + query);
    const services = await get<ServiceUsage[]>('/services' + query);
    expect(summary.data).toMatchObject({ requests: 273809, costUsd: null });
    expect(trends.data).toEqual([{ date: '2026-10-09', ...summary.data }]);
    expect(services.data).toEqual([{ serviceId: 'search', ...summary.data }]);
    const missing = await get<UsageMetrics>(
      '/summary?service=media-resize&from=2026-10-05&to=2026-10-05',
    );
    expect(missing.data).toMatchObject({
      requests: 56975,
      meanDailyP95Ms: null,
      p95Count: 0,
    });
    const conflict = await get<UsageMetrics>(
      '/summary?service=payments-api&from=2026-10-19&to=2026-10-19',
    );
    expect(conflict.data).toMatchObject({ recordCount: 0, errorRate: null });
    expect(conflict.meta.excludedRecordCount).toBe(2);
  });

  it('sorts dates and service metrics and returns evidence-backed insights', async () => {
    const { data: daily } = await get<DailyUsage[]>('/usage/trends');
    expect(daily.map((point) => point.date)).toEqual(
      Array.from(
        { length: 30 },
        (_, index) => `2026-10-${String(index + 1).padStart(2, '0')}`,
      ),
    );
    const { data: ranked } = await get<ServiceUsage[]>(
      '/services?sortBy=requests&sortOrder=asc',
    );
    const requests = ranked.map((service) => service.requests);
    expect(requests).toEqual([...requests].sort((a, b) => a - b));
    const { data: evidence } = await get<UsageInsight[]>(
      '/insights?service=search',
    );
    expect(evidence).toContainEqual(
      expect.objectContaining({
        serviceId: 'search',
        metric: 'meanDailyP95Ms',
        currentWindow: { from: '2026-10-26', to: '2026-10-30' },
        baselineWindow: { from: '2026-10-21', to: '2026-10-25' },
        change: expect.any(Number),
      }),
    );
    const { data: short } = await get<UsageInsight[]>(
      '/insights?service=search&from=2026-10-29',
    );
    expect(short).toMatchObject([
      { status: 'insufficient_data', reason: 'range_too_short' },
      { status: 'insufficient_data', reason: 'range_too_short' },
    ]);
  });

  it('explains insights with thresholds and reports the full-window deterioration', async () => {
    const { data } = await get<UsageInsight[]>('/insights');
    expect(data).toEqual([
      expect.objectContaining({
        serviceId: 'search',
        metric: 'errorRate',
        status: 'critical',
        threshold: { warning: 0.5, critical: 1 },
        reason: null,
      }),
      expect.objectContaining({
        serviceId: 'search',
        metric: 'meanDailyP95Ms',
        status: 'critical',
        threshold: { warning: 25, critical: 50 },
        reason: null,
      }),
    ]);
    expect(data[0]?.change).toBeCloseTo(1.664, 3);
    expect(data[1]?.change).toBeCloseTo(109.647, 3);
    // October 15 has no auth-api latency, so its windows cannot be compared.
    const { data: gap } = await get<UsageInsight[]>(
      '/insights?service=auth-api&from=2026-10-06&to=2026-10-15',
    );
    expect(gap).toContainEqual(
      expect.objectContaining({
        metric: 'meanDailyP95Ms',
        reason: 'missing_p95',
      }),
    );
  });

  it.each([
    'from=2026-02-30',
    'from=2026-10-20&to=2026-10-01',
    'service=unknown',
    'sortBy=unknown',
    'search=a&search=b',
  ])('returns a structured 400 for %s', async (query) => {
    const response = await fetch(base + '/summary?' + query);
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: {
        code: 'VALIDATION_ERROR',
        details: [expect.objectContaining({ message: expect.any(String) })],
      },
    });
  });
});
