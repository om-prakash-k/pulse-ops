import { useUsageFilters } from '../../hooks/useUsageFilters';
import { Card, ErrorState } from '../../shared/ui';
import { Filters } from './Filters';
import type { FilterScopeProps } from './interface';

/**
 * Resolves the shared URL filters for a page, then renders the filter bar and
 * the page content. Dashboard and Services share one filter context.
 */
export const FilterScope = ({
  skeleton,
  sortable = false,
  children,
}: FilterScopeProps) => {
  const { state, filters, serviceIds, bounds, error, retry } =
    useUsageFilters();
  if (!filters || !bounds)
    return error ? (
      <Card>
        <ErrorState message={error.message} onRetry={retry} />
      </Card>
    ) : (
      skeleton
    );
  return (
    <div className="page-stack">
      <Filters
        state={state}
        filters={filters}
        serviceIds={serviceIds}
        bounds={bounds}
        sortable={sortable}
      />
      {children({ filters, state })}
    </div>
  );
};
