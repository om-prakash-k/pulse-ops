import { TrendChart } from '../../components/charts/TrendChart';
import { FilterScope } from '../../components/filters/FilterScope';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../shared/ui';
import { Attention } from './Attention';
import { CONSTANT } from './constant';
import { DashboardSkeleton } from './DashboardSkeleton';
import { DataQuality } from './DataQuality';
import { KpiSummary } from './KpiSummary';
import { ServiceComparison } from './ServiceComparison';
import { ServiceHealth } from './ServiceHealth';

export const DashboardPage = () => (
  <>
    <PageHeader title={CONSTANT.TITLE} description={CONSTANT.DESCRIPTION} />
    <FilterScope skeleton={<DashboardSkeleton />}>
      {({ filters }) => (
        <>
          {/* On phones the attention card moves above the KPIs (CSS order). */}
          <div className="dashboard-summary">
            <KpiSummary filters={filters} />
            <Attention filters={filters} />
          </div>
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
          <div className="dashboard-grid">
            <Card
              className="dashboard-grid__main"
              aria-labelledby="health-heading"
            >
              <ServiceHealth filters={filters} />
            </Card>
            <Card aria-labelledby="quality-heading">
              <DataQuality />
            </Card>
          </div>
        </>
      )}
    </FilterScope>
  </>
);
