import type {
  DailyUsage,
  UsageInsight,
  UsageMetrics,
} from '@pulseops/contracts';
import type { InsightModel } from '../src/models/insightModel';
import type { UsageFilters } from '../src/models/usageModel';

export const metrics: UsageMetrics = {
  requests: 44_133_921,
  errors: 167_073,
  errorRate: 0.378559,
  meanDailyP95Ms: 296.394,
  costUsd: 16_616.27,
  recordCount: 238,
  p95Count: 236,
  validCostCount: 237,
};

export const meta = {
  from: '2026-10-01',
  to: '2026-10-30',
  service: null,
  region: null,
  search: null,
  excludedRecordCount: 3,
};

export const day = (
  date: string,
  overrides: Partial<UsageMetrics> = {},
): DailyUsage => ({
  date,
  ...metrics,
  ...overrides,
});

export const insightDto = (
  overrides: Partial<UsageInsight> = {},
): UsageInsight => ({
  serviceId: 'search',
  metric: 'errorRate',
  currentWindow: { from: '2026-10-26', to: '2026-10-30' },
  baselineWindow: { from: '2026-10-21', to: '2026-10-25' },
  current: 2.945953,
  baseline: 1.281593,
  change: 1.664361,
  status: 'critical',
  threshold: { warning: 0.5, critical: 1 },
  reason: null,
  ...overrides,
});

export const insightModel = (
  overrides: Partial<InsightModel> = {},
): InsightModel => ({
  ...insightDto(),
  currentWindow: { from: new Date('2026-10-26'), to: new Date('2026-10-30') },
  baselineWindow: { from: new Date('2026-10-21'), to: new Date('2026-10-25') },
  ...overrides,
});

export const filters: UsageFilters = {
  service: null,
  from: '2026-10-01',
  to: '2026-10-30',
  search: '',
};
