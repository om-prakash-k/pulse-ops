import type { DashboardFilterState } from '../../../hooks/useDashboardFilters';
import type { SnapshotModel } from '../../../models/snapshotModel';
import type { UsageFilters } from '../../../models/usageModel';

/** Shared filter bar for the dashboard and services pages. */
export interface FiltersProps {
  state: DashboardFilterState;
  /** Resolved filters, used to seed a custom date range. */
  filters: UsageFilters;
  serviceIds: string[];
  bounds: Pick<SnapshotModel, 'from' | 'to'>;
  /** Shows the service sort controls; only pages with a service list need them. */
  sortable: boolean;
}

export interface FilterControlsProps extends FiltersProps {
  /** Shows visible field labels when the controls sit in the mobile sheet. */
  stacked?: boolean;
}

export interface ActiveFiltersProps extends FiltersProps {
  onClearSearch: () => void;
}

export interface CustomRangeProps {
  from: string | null;
  to: string | null;
  min: string | null;
  max: string | null;
  stacked: boolean;
}
