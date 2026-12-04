import type { DateRange } from '../../../hooks/useDashboardFilters';
import type { ServiceSortKey } from '../../../models/usageModel';
import { METRIC } from '../../../shared/constants/metrics';
import { CONSTANT } from './constant';

export const RANGE_LABEL: Record<DateRange, string> = {
  '7d': CONSTANT.RANGE_7D,
  '14d': CONSTANT.RANGE_14D,
  '30d': CONSTANT.RANGE_30D,
  custom: CONSTANT.RANGE_CUSTOM,
};

export const SORT_LABEL: Record<ServiceSortKey, string> = {
  serviceId: CONSTANT.SERVICE_NAME,
  requests: METRIC.requests.label,
  errors: METRIC.errors.label,
  errorRate: METRIC.errorRate.label,
  meanDailyP95Ms: METRIC.meanDailyP95Ms.label,
  costUsd: METRIC.costUsd.label,
};
