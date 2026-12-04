import { TrendChart } from '../../components/charts/TrendChart';
import { FilterScope } from '../../components/filters/FilterScope';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../shared/ui';
import { CONSTANT } from './constant';
import { DashboardSkeleton } from './DashboardSkeleton';
import { KpiSummary } from './KpiSummary';
import { ServiceComparison } from './ServiceComparison';

export const DashboardPage = () => (
  <>
    <PageHeader title={CONSTANT.TITLE} description={CONSTANT.DESCRIPTION} />
    <FilterScope skeleton={<DashboardSkeleton />}>
      {({ filters }) => (
        <>
          <KpiSummary filters={filters} />
          <div className="dashboard-grid">
            <Card
              className="dashboard-grid__main"
              aria-labelledby="trend-heading"
            >
              <TrendChart filters={filters} headingId="trend-heading" />
            </Card>
            <Card aria-labelledby="comparison-heading">
              <ServiceComparison filters={filters} />
            </Card>
          </div>
        </>
      )}
    </FilterScope>
  </>
);
