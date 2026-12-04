import type { ServiceUsage } from '@pulseops/contracts';

export interface UsageMetricsModel {
  requests: number;
  errors: number;
  errorRate: number | null;
  meanDailyP95Ms: number | null;
  costUsd: number | null;
  recordCount: number;
  p95Count: number;
  validCostCount: number;
}

export interface DailyUsageModel extends UsageMetricsModel {
  date: Date;
}

export interface ServiceUsageModel extends UsageMetricsModel {
  serviceId: string;
}

export interface ServiceTrendModel {
  serviceId: string;
  days: DailyUsageModel[];
}

export interface UsageSelectionModel {
  from: Date | null;
  to: Date | null;
  service: string | null;
  search: string | null;
  excludedRecordCount: number;
}

export interface UsageResultModel<T> {
  data: T;
  meta: UsageSelectionModel;
}

export const SERVICE_SORT_KEYS = [
  'serviceId',
  'requests',
  'errors',
  'errorRate',
  'meanDailyP95Ms',
  'costUsd',
] as const satisfies readonly (keyof ServiceUsage)[];

export type ServiceSortKey = (typeof SERVICE_SORT_KEYS)[number];
export type MetricKey = Exclude<ServiceSortKey, 'serviceId'>;
export type SortOrder = 'asc' | 'desc';

/** The shared filter contract every dashboard widget requests with. */
export interface UsageFilters {
  service: string | null;
  from: string | null;
  to: string | null;
  search: string;
}

export interface ServiceSort {
  sortBy: ServiceSortKey;
  sortOrder: SortOrder;
}
