import { lazy, Suspense } from 'react';
import type { EChartProps } from './interface';

const EChartCanvas = lazy(async () => {
  const { EChart } = await import('./EChart');
  return { default: EChart };
});

/** Loads ECharts on demand so filters and KPIs render before the chart library arrives. */
export const EChart = (props: EChartProps) => (
  <Suspense
    fallback={
      <div
        className="chart-skeleton"
        aria-hidden="true"
        style={{ height: props.height }}
      />
    }
  >
    <EChartCanvas {...props} />
  </Suspense>
);
