import { lazy, Suspense } from 'react';
import { ChartSkeleton } from './ChartSkeleton';
import type { EChartProps } from './interface';

export { ChartSkeleton } from './ChartSkeleton';
export { Sparkline } from './Sparkline';

const EChartCanvas = lazy(async () => {
  const { EChart } = await import('./EChart');
  return { default: EChart };
});

/** Loads ECharts on demand so filters and KPIs render before the chart library arrives. */
export const EChart = (props: EChartProps) => (
  <Suspense fallback={<ChartSkeleton height={props.height} />}>
    <EChartCanvas {...props} />
  </Suspense>
);
