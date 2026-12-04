import type {
  InsufficientReason,
  UsageInsight,
  UsageMetrics,
  UsageResponse,
} from '@pulseops/contracts';
import { insightRules } from '../config/insights.ts';
import type { UsageRow } from '../mappers/usage.ts';
import { aggregate, groupBy } from './usage.ts';

const millisecondsPerDay = 86_400_000;

/** First failed requirement, checked in the order a user can act on it. */
const insufficientReason = (
  metric: UsageInsight['metric'],
  rangeDays: number,
  current: UsageMetrics,
  baseline: UsageMetrics,
): InsufficientReason => {
  const days = insightRules.windowDays;
  if (rangeDays < days * 2) return 'range_too_short';
  if (current.recordCount < days || baseline.recordCount < days)
    return 'missing_days';
  if (metric === 'errorRate') return 'low_volume';
  if (current.p95Count < days || baseline.p95Count < days) return 'missing_p95';
  return 'zero_baseline';
};

export const insights = (
  rows: readonly UsageRow[],
  { from, to }: UsageResponse<unknown>['meta'],
): UsageInsight[] => {
  if (!from || !to || rows.length === 0) return [];
  const end = Date.parse(to);
  const rangeDays = (end - Date.parse(from)) / millisecondsPerDay + 1;
  const dayBeforeEnd = (offset: number) =>
    new Date(end - offset * millisecondsPerDay).toISOString().split('T')[0] ??
    to;
  const days = insightRules.windowDays;
  const currentWindow = { from: dayBeforeEnd(days - 1), to };
  const baselineWindow = {
    from: dayBeforeEnd(2 * days - 1),
    to: dayBeforeEnd(days),
  };
  const result: UsageInsight[] = [];
  for (const [serviceId, group] of groupBy(rows, 'serviceId')) {
    const current = aggregate(
      group.filter((row) => row.date >= currentWindow.from && row.date <= to),
    );
    const baseline = aggregate(
      group.filter(
        (row) =>
          row.date >= baselineWindow.from && row.date <= baselineWindow.to,
      ),
    );
    const enoughTraffic =
      current.recordCount === days &&
      baseline.recordCount === days &&
      current.requests >= insightRules.minimumRequests &&
      baseline.requests >= insightRules.minimumRequests;
    const enoughLatency =
      current.p95Count === days && baseline.p95Count === days;
    const evidence = { serviceId, currentWindow, baselineWindow };
    const currentRate = current.errorRate;
    const baselineRate = baseline.errorRate;
    const currentLatency = current.meanDailyP95Ms;
    const baselineLatency = baseline.meanDailyP95Ms;
    const rateChange =
      enoughTraffic && currentRate !== null && baselineRate !== null
        ? currentRate - baselineRate
        : null;
    const latencyChange =
      enoughLatency &&
      currentLatency !== null &&
      baselineLatency !== null &&
      baselineLatency > 0
        ? ((currentLatency - baselineLatency) / baselineLatency) * 100
        : null;
    for (const item of [
      {
        metric: 'errorRate',
        current: currentRate,
        baseline: baselineRate,
        change: rateChange,
        warning: insightRules.errorRateIncrease,
      },
      {
        metric: 'meanDailyP95Ms',
        current: currentLatency,
        baseline: baselineLatency,
        change: latencyChange,
        warning: insightRules.latencyPercentIncrease,
      },
    ] as const) {
      const { warning, change, ...measurement } = item;
      if (change !== null && change < warning) continue;
      const critical = warning * insightRules.criticalMultiplier;
      const status =
        change === null
          ? 'insufficient_data'
          : change >= critical
            ? 'critical'
            : 'warning';
      result.push({
        ...evidence,
        ...measurement,
        change,
        status,
        threshold: { warning, critical },
        reason:
          status === 'insufficient_data'
            ? insufficientReason(item.metric, rangeDays, current, baseline)
            : null,
      });
    }
  }
  const priority = { critical: 0, warning: 1, insufficient_data: 2 };
  return result.sort(
    (a, b) =>
      priority[a.status] - priority[b.status] ||
      a.serviceId.localeCompare(b.serviceId),
  );
};
