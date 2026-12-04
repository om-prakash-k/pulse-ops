import type { MetricKey } from '../models/usageModel';

const wholeNumber = new Intl.NumberFormat('en');
const compactNumber = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumFractionDigits: 1,
});
const percent = new Intl.NumberFormat('en', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const milliseconds = new Intl.NumberFormat('en', { maximumFractionDigits: 0 });
const usd = new Intl.NumberFormat('en', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const compactUsd = new Intl.NumberFormat('en', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const shortDate = new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});
const mediumDate = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

const exactUsd = new Intl.NumberFormat('en', {
  style: 'currency',
  currency: 'USD',
});
const dateTime = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export const formatCount = (value: number) => wholeNumber.format(value);
/** Cents-precise, for audit rows that show raw source values. */
export const formatExactUsd = (value: number) => exactUsd.format(value);
/** Local date and time, for timestamps such as when the API loaded the file. */
export const formatDateTime = (value: Date) => dateTime.format(value);
export const formatCompact = (value: number) => compactNumber.format(value);
export const formatShortDate = (value: Date) => shortDate.format(value);
export const formatMediumDate = (value: Date) => mediumDate.format(value);
export const toIsoDate = (value: Date) => value.toISOString().slice(0, 10);

const formatters: Record<MetricKey, (value: number) => string> = {
  requests: formatCount,
  errors: formatCount,
  errorRate: (value) => `${percent.format(value)}%`,
  meanDailyP95Ms: (value) => `${milliseconds.format(value)} ms`,
  costUsd: (value) => usd.format(value),
};

const compactFormatters: Record<MetricKey, (value: number) => string> = {
  ...formatters,
  requests: formatCompact,
  errors: formatCompact,
  costUsd: (value) => compactUsd.format(value),
};

/** Formats a measured value, or returns null so the caller can show its own missing-data copy. */
export const formatMetric = (
  metric: MetricKey,
  value: number | null,
  compact = false,
) =>
  value === null
    ? null
    : (compact ? compactFormatters : formatters)[metric](value);
