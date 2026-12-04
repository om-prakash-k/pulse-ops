import type { ServiceSort, UsageFilters } from '../../models/usageModel';

export interface ServiceMonogramProps {
  serviceId: string;
  size?: 'sm' | 'md' | 'lg';
}

export interface ServicesWidgetProps {
  filters: UsageFilters;
}

export interface ServiceTableSectionProps extends ServicesWidgetProps {
  sort: ServiceSort;
}
