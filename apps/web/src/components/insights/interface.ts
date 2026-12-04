import type { InsightModel, ServiceStatus } from '../../models/insightModel';
import type { UsageFilters } from '../../models/usageModel';

export interface InsightEvidenceProps {
  insight: InsightModel;
}

export interface InsightCardProps {
  insight: InsightModel;
  /** Dashboard filters, so the service detail opens on the same selection. */
  filters: UsageFilters;
  headingLevel?: 'h2' | 'h3';
}

export interface StatusBadgeProps {
  status: ServiceStatus;
}
