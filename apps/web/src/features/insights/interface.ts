import type { InsightModel } from '../../models/insightModel';
import type { UsageFilters } from '../../models/usageModel';

export interface InsightsContentProps {
  filters: UsageFilters;
}

export interface InsightListProps {
  insights: InsightModel[];
}

export interface InsightsSummaryProps extends InsightListProps {
  serviceCount: number;
  stableCount: number;
}
