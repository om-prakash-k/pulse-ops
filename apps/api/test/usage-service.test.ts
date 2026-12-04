import { describe, expect, it } from 'vitest';
import { mapUsage } from '../src/mappers/usage.ts';
import {
  aggregate,
  services,
  serviceTrends,
  trends,
} from '../src/services/usage.ts';
import { row } from './fixtures.ts';

describe('mapUsage', () => {
  it('normalises the service ID and converts cost to cents', () => {
    expect(
      mapUsage({
        date: '2026-10-19',
        service: '  Payments-API ',
        region: 'ap-south-1',
        requests: 10,
        errors: 1,
        p95_ms: 46,
        cost_usd: 147.03,
      }),
    ).toEqual({
      date: '2026-10-19',
      serviceId: 'payments-api',
      region: 'ap-south-1',
      requests: 10,
      errors: 1,
      p95Ms: 46,
      costCents: 14703,
    });
  });

  it('keeps a null P95 and drops only a negative cost', () => {
    const mapped = mapUsage({
      date: '2026-10-09',
      service: 'search',
      region: 'ap-southeast-1',
      requests: 5,
      errors: 0,
      p95_ms: null,
      cost_usd: -130.28,
    });
    expect(mapped.p95Ms).toBeNull();
    expect(mapped.costCents).toBeNull();
    expect(mapped.requests).toBe(5);
  });

  it('rejects an unknown service', () => {
    expect(() =>
      mapUsage({
        date: '2026-10-01',
        service: 'billing',
        region: 'us-east-1',
        requests: 1,
        errors: 0,
        p95_ms: 1,
        cost_usd: 1,
      }),
    ).toThrow();
  });
});

describe('aggregate', () => {
  it('returns explicit nulls, not zeros, when nothing was measured', () => {
    expect(aggregate([])).toEqual({
      requests: 0,
      errors: 0,
      errorRate: null,
      meanDailyP95Ms: null,
      costUsd: null,
      recordCount: 0,
      p95Count: 0,
      validCostCount: 0,
    });
  });

  it('weights the error rate by requests instead of averaging daily rates', () => {
    const result = aggregate([
      row({ requests: 1_000, errors: 100 }),
      row({ requests: 9_000, errors: 0 }),
    ]);
    // Averaging the daily rates would give 5%; the weighted rate is 1%.
    expect(result.errorRate).toBe(1);
  });

  it('ignores missing P95 and invalid cost while counting coverage', () => {
    const result = aggregate([
      row({ p95Ms: 100, costCents: 250 }),
      row({ p95Ms: null, costCents: null }),
      row({ p95Ms: 300, costCents: 150 }),
    ]);
    expect(result).toMatchObject({
      meanDailyP95Ms: 200,
      p95Count: 2,
      costUsd: 4,
      validCostCount: 2,
      recordCount: 3,
    });
  });
});

describe('trends and services', () => {
  const rows = [
    row({ date: '2026-10-02', serviceId: 'search', requests: 10, errors: 1 }),
    row({ date: '2026-10-01', serviceId: 'ledger', requests: 30, errors: 0 }),
    row({ date: '2026-10-02', serviceId: 'ledger', requests: 20, errors: 2 }),
    row({ date: '2026-10-01', serviceId: 'reports', p95Ms: null }),
  ];

  it('groups daily trends by date', () => {
    expect(trends(rows).map(({ date, requests }) => [date, requests])).toEqual([
      ['2026-10-02', 30],
      ['2026-10-01', 10_030],
    ]);
  });

  it('sorts services by the chosen metric, missing values last, ties by ID', () => {
    const byP95 = services(rows, {
      sortBy: 'meanDailyP95Ms',
      sortOrder: 'desc',
    }).map(({ serviceId }) => serviceId);
    expect(byP95.at(-1)).toBe('reports');
    const byName = services(rows, { sortBy: 'serviceId' }).map(
      ({ serviceId }) => serviceId,
    );
    expect(byName).toEqual(['ledger', 'reports', 'search']);
  });

  it('defaults to descending requests', () => {
    expect(services(rows, {}).map(({ serviceId }) => serviceId)[0]).toBe(
      'reports',
    );
  });

  it('builds one daily series per service, in service ID order', () => {
    const series = serviceTrends(rows);
    expect(series.map(({ serviceId }) => serviceId)).toEqual([
      'ledger',
      'reports',
      'search',
    ]);
    expect(series[0]?.days.map(({ date }) => date)).toEqual([
      '2026-10-01',
      '2026-10-02',
    ]);
  });
});
