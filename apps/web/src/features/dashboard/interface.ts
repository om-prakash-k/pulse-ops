import type { SnapshotModel } from '../../models/snapshotModel';
import type { ServiceSort, UsageFilters } from '../../models/usageModel';
import type { DashboardFilterState } from '../../hooks/useDashboardFilters';

export interface WidgetProps {
  filters: UsageFilters;
}

export interface ServiceOverviewProps extends WidgetProps {
  sort: ServiceSort;
}

export interface FiltersProps extends WidgetProps {
  state: DashboardFilterState;
  serviceIds: string[];
  bounds: Pick<SnapshotModel, 'from' | 'to'>;
}
