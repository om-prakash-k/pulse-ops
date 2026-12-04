import type { ReactNode } from 'react';
import type { DashboardFilterState } from '../../hooks/useDashboardFilters';
import type { UsageFilters } from '../../models/usageModel';

export interface FilterScopeContext {
  filters: UsageFilters;
  state: DashboardFilterState;
}

export interface FilterScopeProps {
  /** Shown while the snapshot bounds and service list load. */
  skeleton: ReactNode;
  /** Shows service sort controls, for pages that list services. */
  sortable?: boolean;
  children: (context: FilterScopeContext) => ReactNode;
}
