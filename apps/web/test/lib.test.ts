import { describe, expect, it } from 'vitest';
import { toRouteUrl, beforeSendAnalytics } from '../src/lib/analytics';
import {
  formatCount,
  formatExactUsd,
  formatMetric,
  toIsoDate,
} from '../src/lib/format';
import {
  formatChange,
  formatWindow,
  isAlert,
  STATUS_PRIORITY,
  statusByService,
} from '../src/lib/insights';
import { insightModel } from './fixtures';

describe.concurrent('format', () => {
  it('formats each metric with its unit', () => {
    expect(formatMetric('requests', 44_133_921)).toBe('44,133,921');
    expect(formatMetric('errorRate', 0.378559)).toBe('0.38%');
    expect(formatMetric('meanDailyP95Ms', 296.394)).toBe('296 ms');
    expect(formatMetric('costUsd', 16_616.27)).toBe('$16,616');
  });

  it('uses compact notation for chart axes', () => {
    expect(formatMetric('requests', 15_859_181, true)).toBe('15.9M');
    expect(formatMetric('costUsd', 3_838, true)).toBe('$3.8K');
  });

  it('returns null for a missing value so callers choose the copy', () => {
    expect(formatMetric('meanDailyP95Ms', null)).toBeNull();
  });

  it('keeps cents and dates exact', () => {
    expect(formatExactUsd(-130.28)).toBe('-$130.28');
    expect(formatCount(241)).toBe('241');
    expect(toIsoDate(new Date('2026-10-30'))).toBe('2026-10-30');
  });
});

describe.concurrent('insight helpers', () => {
  it('picks the worst status per service; no insight means stable', () => {
    const statuses = statusByService(
      [
        insightModel({ status: 'insufficient_data' }),
        insightModel({ metric: 'meanDailyP95Ms', status: 'critical' }),
        insightModel({ serviceId: 'ledger', status: 'warning' }),
      ],
      ['search', 'ledger', 'reports'],
    );
    expect(Object.fromEntries(statuses)).toEqual({
      search: 'critical',
      ledger: 'warning',
      reports: 'stable',
    });
  });

  it('orders statuses from most to least urgent', () => {
    expect(STATUS_PRIORITY.critical).toBeLessThan(STATUS_PRIORITY.warning);
    expect(STATUS_PRIORITY.insufficient_data).toBeLessThan(
      STATUS_PRIORITY.stable,
    );
  });

  it('treats only critical and warning as alerts', () => {
    expect(isAlert({ status: 'critical' })).toBe(true);
    expect(isAlert({ status: 'insufficient_data' })).toBe(false);
  });

  it('formats changes in points for error rate and percent for latency', () => {
    expect(formatChange('errorRate', 1.664361)).toBe('+1.66 pts');
    expect(formatChange('meanDailyP95Ms', 109.646)).toBe('+110%');
    expect(
      formatWindow({
        from: new Date('2026-10-26'),
        to: new Date('2026-10-30'),
      }),
    ).toBe('Oct 26 – Oct 30');
  });
});

describe.concurrent('analytics URL clean-up', () => {
  it('reports the hash route as a path and drops filter values', () => {
    expect(toRouteUrl('https://pulse-ops.app/#/services?range=7d&q=pay')).toBe(
      'https://pulse-ops.app/services',
    );
    expect(toRouteUrl('https://pulse-ops.app/')).toBe('https://pulse-ops.app/');
  });

  it('rewrites the URL of every analytics event', () => {
    expect(
      beforeSendAnalytics({
        type: 'pageview',
        url: 'https://pulse-ops.app/#/insights?service=search',
      }),
    ).toEqual({ type: 'pageview', url: 'https://pulse-ops.app/insights' });
  });
});
