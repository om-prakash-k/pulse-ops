import type { UsageFilters } from '../../../models/usageModel';

export interface TrendChartProps {
  filters: UsageFilters;
  /** Heading level, so the chart can nest inside the service detail panel. */
  headingLevel?: 'h2' | 'h3';
  headingId: string;
}
