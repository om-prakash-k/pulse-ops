import type { ServiceSort, UsageFilters } from '../../models/usageModel';

export interface ServicesWidgetProps {
  filters: UsageFilters;
}

export interface ServiceTableSectionProps extends ServicesWidgetProps {
  sort: ServiceSort;
}
