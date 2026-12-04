import { CONSTANT } from './constant';

export const DashboardSkeleton = () => (
  <div className="dashboard" role="status">
    <span className="sr-only">{CONSTANT.LOADING}</span>
    <div className="skeleton skeleton--control" aria-hidden="true" />
    <div className="kpi-grid" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <div key={index} className="kpi-card">
          <div className="kpi-body">
            <div className="skeleton skeleton--short" />
            <div className="skeleton skeleton--tall" />
          </div>
        </div>
      ))}
    </div>
    <div
      className="chart-skeleton"
      aria-hidden="true"
      style={{ height: 320 }}
    />
  </div>
);
