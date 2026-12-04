import { ChartSkeleton } from '../../components/charts';
import { Card } from '../../shared/ui';
import { CONSTANT } from './constant';
import { KpiSkeleton } from './KpiSummary/KpiSkeleton';

/** Mirrors the dashboard layout so content settles into place without jumping. */
export const DashboardSkeleton = () => (
  <div className="dashboard" role="status">
    <span className="sr-only">{CONSTANT.LOADING}</span>
    <div className="filter-row" aria-hidden="true">
      <div className="skeleton skeleton--control skeleton--search" />
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="skeleton skeleton--control skeleton--pill"
        />
      ))}
    </div>
    <KpiSkeleton />
    <div className="dashboard-grid" aria-hidden="true">
      <Card className="dashboard-grid__main">
        <div className="skeleton skeleton--heading" />
        <ChartSkeleton height={280} />
      </Card>
      <Card>
        <div className="skeleton skeleton--heading" />
        <ChartSkeleton height={280} />
      </Card>
    </div>
  </div>
);
