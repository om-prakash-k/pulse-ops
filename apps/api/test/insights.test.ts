import { describe, expect, it } from 'vitest';
import { insights } from '../src/services/insights.ts';
import { days, meta } from './fixtures.ts';

const TEN_DAYS = meta('2026-10-01', '2026-10-10');

describe('insights', () => {
  it('flags a critical error-rate rise with evidence and thresholds', () => {
    // Baseline 1% for 5 days, then 2%: +1 point, twice the 0.5 point threshold.
    const rows = days(10, (i) => ({ errors: i < 5 ? 100 : 200 }));
    expect(insights(rows, TEN_DAYS)).toEqual([
      {
        serviceId: 'search',
        metric: 'errorRate',
        currentWindow: { from: '2026-10-06', to: '2026-10-10' },
        baselineWindow: { from: '2026-10-01', to: '2026-10-05' },
        current: 2,
        baseline: 1,
        change: 1,
        status: 'critical',
        threshold: { warning: 0.5, critical: 1 },
        reason: null,
      },
    ]);
  });

  it('raises a warning between the thresholds and nothing below them', () => {
    const warning = days(10, (i) => ({ errors: i < 5 ? 100 : 160 }));
    expect(insights(warning, TEN_DAYS)[0]?.status).toBe('warning');
    const steady = days(10, (i) => ({ errors: i < 5 ? 100 : 120 }));
    expect(insights(steady, TEN_DAYS)).toEqual([]);
  });

  it('measures latency change as relative percent', () => {
    const rows = days(10, (i) => ({ p95Ms: i < 5 ? 200 : 260 }));
    expect(insights(rows, TEN_DAYS)[0]).toMatchObject({
      metric: 'meanDailyP95Ms',
      change: 30,
      status: 'warning',
      threshold: { warning: 25, critical: 50 },
    });
  });

  it.each([
    ['range_too_short', days(6), meta('2026-10-01', '2026-10-06')],
    ['missing_days', days(10).filter((_, i) => i !== 7), TEN_DAYS],
  ] as const)('reports %s for both metrics', (reason, rows, selection) => {
    expect(insights(rows, selection).map((insight) => insight.reason)).toEqual([
      reason,
      reason,
    ]);
  });

  it('reports low volume, missing P95 and zero baseline per metric', () => {
    const lowVolume = days(10, () => ({ requests: 100, errors: 1 }));
    expect(insights(lowVolume, TEN_DAYS)).toEqual([
      expect.objectContaining({ metric: 'errorRate', reason: 'low_volume' }),
    ]);
    const gap = days(10, (i) => ({ p95Ms: i === 8 ? null : 200 }));
    expect(insights(gap, TEN_DAYS)).toEqual([
      expect.objectContaining({
        metric: 'meanDailyP95Ms',
        reason: 'missing_p95',
      }),
    ]);
    const zero = days(10, (i) => ({ p95Ms: i < 5 ? 0 : 100 }));
    expect(insights(zero, TEN_DAYS)).toEqual([
      expect.objectContaining({ reason: 'zero_baseline' }),
    ]);
  });

  it('returns nothing without rows or a range', () => {
    expect(insights([], TEN_DAYS)).toEqual([]);
    expect(insights(days(10), meta(null, null))).toEqual([]);
  });
});
