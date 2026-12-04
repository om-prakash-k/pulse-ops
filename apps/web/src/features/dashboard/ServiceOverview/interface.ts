import type {
  ServiceSort,
  ServiceUsageModel,
  UsageFilters,
} from '../../../models/usageModel';

export interface ServiceListProps {
  services: ServiceUsageModel[];
  filters: UsageFilters;
  sort: ServiceSort;
}
