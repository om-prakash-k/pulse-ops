import type { UsageResponse } from '@pulseops/contracts';
import type { UsageRow } from '../src/mappers/usage.ts';

export const row = (overrides: Partial<UsageRow> = {}): UsageRow => ({
  date: '2026-10-01',
  serviceId: 'search',
  region: 'ap-southeast-1',
  requests: 10_000,
  errors: 100,
  p95Ms: 200,
  costCents: 1_000,
  ...overrides,
});

/** One row per day for `days` days from 2026-10-01, built by `perDay(dayIndex)`. */
export const days = (
  count: number,
  perDay: (index: number) => Partial<UsageRow> = () => ({}),
): UsageRow[] =>
  Array.from({ length: count }, (_, index) =>
    row({
      date: `2026-10-${String(index + 1).padStart(2, '0')}`,
      ...perDay(index),
    }),
  );

export const meta = (
  from: string | null,
  to: string | null,
): UsageResponse<unknown>['meta'] => ({
  from,
  to,
  service: null,
  region: null,
  search: null,
  excludedRecordCount: 0,
});
