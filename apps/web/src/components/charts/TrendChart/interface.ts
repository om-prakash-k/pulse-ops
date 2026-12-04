import type { DateWindowModel } from '../../../models/insightModel';
import type { UsageFilters } from '../../../models/usageModel';
import type { TrendMetric } from './constant';

export interface ComparedWindows {
  baseline: DateWindowModel;
  current: DateWindowModel;
}

export interface TrendChartProps {
  filters: UsageFilters;
  /** Heading level, so the chart can nest inside the service detail panel. */
  headingLevel?: 'h2' | 'h3';
  headingId: string;
  /** Metric shown first, e.g. the one an insight is about. */
  initialMetric?: TrendMetric;
  /** Insight windows to shade on the chart. */
  windows?: ComparedWindows;
}
