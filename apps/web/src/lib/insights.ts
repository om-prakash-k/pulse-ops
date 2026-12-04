import type {
  DateWindowModel,
  InsightMetric,
  InsightModel,
  ServiceStatus,
} from '../models/insightModel';
import { formatShortDate } from './format';

/** Lower is more urgent; used to pick a service's worst status and to sort. */
export const STATUS_PRIORITY: Record<ServiceStatus, number> = {
  critical: 0,
  warning: 1,
  insufficient_data: 2,
  stable: 3,
};

/**
 * Worst status per service in view. The API only returns insights for rules
 * that fired or could not be evaluated, so a service without one is stable.
 */
export const statusByService = (
  insights: InsightModel[],
  serviceIds: string[],
) => {
  const statuses = new Map<string, ServiceStatus>(
    serviceIds.map((serviceId) => [serviceId, 'stable']),
  );
  for (const { serviceId, status } of insights) {
    const current = statuses.get(serviceId) ?? 'stable';
    if (STATUS_PRIORITY[status] < STATUS_PRIORITY[current])
      statuses.set(serviceId, status);
  }
  return statuses;
};

export const isAlert = ({ status }: Pick<InsightModel, 'status'>) =>
  status === 'critical' || status === 'warning';

const points = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat('en', { maximumFractionDigits: 0 });

/** Error rate changes are percentage points; P95 changes are relative percent. */
export const formatChange = (metric: InsightMetric, value: number) =>
  metric === 'errorRate'
    ? `+${points.format(value)} pts`
    : `+${percent.format(value)}%`;

export const formatWindow = ({ from, to }: DateWindowModel) =>
  `${formatShortDate(from)} – ${formatShortDate(to)}`;
