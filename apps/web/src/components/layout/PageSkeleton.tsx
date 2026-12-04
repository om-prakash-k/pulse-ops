import { ChartSkeleton } from '../charts';
import { Card } from '../../shared/ui';
import { CONSTANT } from './constant';
import type { PageSkeletonProps } from './interface';

/** Placeholder for a page's code (with heading) or its first data (without). */
export const PageSkeleton = ({
  heading = true,
  filters = true,
}: PageSkeletonProps) => (
  <div className="page-skeleton" role="status">
    <span className="sr-only">{CONSTANT.LOADING_PAGE}</span>
    {heading && (
      <div className="page-skeleton-heading" aria-hidden="true">
        <div className="skeleton skeleton--title" />
        <div className="skeleton skeleton--line" />
      </div>
    )}
    {filters && (
      <div className="filter-row" aria-hidden="true">
        <div className="skeleton skeleton--control skeleton--search" />
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="skeleton skeleton--control skeleton--pill"
          />
        ))}
      </div>
    )}
    <div className="kpi-grid" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <div key={index} className="skeleton skeleton--card" />
      ))}
    </div>
    <Card aria-hidden="true">
      <div className="skeleton skeleton--heading" />
      <ChartSkeleton height={260} />
    </Card>
  </div>
);
