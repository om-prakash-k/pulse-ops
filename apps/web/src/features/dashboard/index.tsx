import { useUsageFilters } from '../../hooks/useUsageFilters';
import { APP_SECTION } from '../../shared/constants/routes';
import { Card, ErrorState } from '../../shared/ui';
import { DashboardSkeleton } from './DashboardSkeleton';
import { Filters } from './Filters';
import { KpiSummary } from './KpiSummary';
import { ServiceComparison } from './ServiceComparison';
import { ServiceOverview } from './ServiceOverview';
import { TrendChart } from './TrendChart';

export const Dashboard = () => {
  const { state, filters, serviceIds, bounds, error, retry } =
    useUsageFilters();

  if (!filters || !bounds) {
    return error ? (
      <Card>
        <ErrorState message={error.message} onRetry={retry} />
      </Card>
    ) : (
      <DashboardSkeleton />
    );
  }

  return (
    <div className="dashboard">
      <Filters
        state={state}
        filters={filters}
        serviceIds={serviceIds}
        bounds={bounds}
      />
      <KpiSummary filters={filters} />
      <div className="dashboard-grid">
        <Card className="dashboard-grid__main" aria-labelledby="trend-heading">
          <TrendChart filters={filters} headingId="trend-heading" />
        </Card>
        <Card aria-labelledby="comparison-heading">
          <ServiceComparison filters={filters} />
        </Card>
      </div>
      <Card
        id={APP_SECTION.SERVICES}
        tabIndex={-1}
        aria-labelledby="services-heading"
      >
        <ServiceOverview
          filters={filters}
          sort={{ sortBy: state.sortBy, sortOrder: state.sortOrder }}
        />
      </Card>
    </div>
  );
};
