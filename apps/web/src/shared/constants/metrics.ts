import type { MetricKey } from '../../models/usageModel';

interface MetricDefinition {
  label: string;
  definition: string;
  /** CSS custom property holding the metric's chart colour. */
  colorToken: string;
}

export const METRIC: Record<MetricKey, MetricDefinition> = {
  requests: {
    label: 'Requests',
    definition: 'Sum of requests across trusted rows in the selection.',
    colorToken: '--chart-requests',
  },
  errors: {
    label: 'Errors',
    definition: 'Sum of errors across trusted rows in the selection.',
    colorToken: '--chart-errors',
  },
  errorRate: {
    label: 'Weighted error rate',
    definition:
      'Total errors divided by total requests, as a percentage. Daily or per-service rates are not averaged.',
    colorToken: '--chart-error-rate',
  },
  meanDailyP95Ms: {
    label: 'Mean daily P95',
    definition:
      'Average of the available daily P95 latency values. Rows without a P95 are ignored. This is not a combined P95 across all requests.',
    colorToken: '--chart-latency',
  },
  costUsd: {
    label: 'Cost',
    definition:
      'Sum of valid, non-negative daily costs in USD. Invalid costs are excluded.',
    colorToken: '--chart-cost',
  },
};

export const METRIC_COPY = {
  NOT_ENOUGH_DATA: 'Not enough data',
  NO_DATA: 'No data',
} as const;
