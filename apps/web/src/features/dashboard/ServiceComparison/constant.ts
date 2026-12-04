import type { MetricKey } from '../../../models/usageModel';

export const CONSTANT = {
  HEADING: 'Service comparison',
  METRIC: 'Compare by',
  LOADING: 'Loading service comparison',
  EMPTY: 'No services match these filters.',
  BY_SERVICE: 'by service, highest first:',
  NO_DATA_FOR: 'No data for',
  VIEW_ALL: 'View all services',
} as const;

export const COMPARISON_METRICS = [
  'requests',
  'errorRate',
  'meanDailyP95Ms',
  'costUsd',
] as const satisfies readonly MetricKey[];

export type ComparisonMetric = (typeof COMPARISON_METRICS)[number];
