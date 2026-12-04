import type { MetricKey } from '../../../models/usageModel';

export const CONSTANT = {
  HEADING: 'Daily trend',
  METRIC_GROUP: 'Trend metric',
  LOADING: 'Loading daily trend',
  EMPTY: 'No daily records match these filters.',
  BY_DAY: 'by day',
  TO: 'to',
  HIGHEST: 'Highest',
  LOWEST: 'Lowest',
  ON: 'on',
  NO_VALUES: 'No measured values in this range.',
  P95_COVERAGE: 'P95 coverage',
  ROWS: 'rows',
  DAILY: 'Daily',
  BASELINE_BAND: 'Previous 5 days',
  CURRENT_BAND: 'Last 5 days',
  WINDOWS_NOTE: 'Shaded: the two 5-day windows the insight compares.',
  META_SEPARATOR: ' · ',
  RANGE_SEPARATOR: ' – ',
} as const;

export const TREND_METRICS = [
  'requests',
  'errors',
  'errorRate',
  'meanDailyP95Ms',
] as const satisfies readonly MetricKey[];

export type TrendMetric = (typeof TREND_METRICS)[number];

/** Short tab labels; the full definition stays on each KPI. */
export const TREND_TAB_LABEL: Record<TrendMetric, string> = {
  requests: 'Requests',
  errors: 'Errors',
  errorRate: 'Error rate',
  meanDailyP95Ms: 'P95 latency',
};
