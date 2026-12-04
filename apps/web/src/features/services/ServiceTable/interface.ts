import type { ServiceStatus } from '../../../models/insightModel';
import type {
  ServiceSort,
  ServiceUsageModel,
  UsageFilters,
} from '../../../models/usageModel';

/** Largest values in view, used to scale the inline bars. */
export interface ServiceScale {
  requests: number;
  errorRate: number;
}

export interface ServiceListProps {
  services: ServiceUsageModel[];
  filters: UsageFilters;
  sort: ServiceSort;
  /** Daily request counts per service ID, oldest first. */
  series: ReadonlyMap<string, (number | null)[]>;
  /** Insight status per service; missing while insights load. */
  statuses: ReadonlyMap<string, ServiceStatus>;
  scale: ServiceScale;
}

export interface MeterProps {
  value: number | null;
  max: number;
  tone: 'requests' | 'error-rate';
}

export interface ServiceStatusCellProps {
  status: ServiceStatus | undefined;
}

export interface ServiceNameProps {
  service: ServiceUsageModel;
}
