import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { InsightMetric, InsightModel } from '../../../models/insightModel';
import type { MetricKey, UsageFilters } from '../../../models/usageModel';

export interface ServiceDetailBodyProps {
  serviceId: string;
  filters: UsageFilters;
  /** Opens the chart on this insight's metric, e.g. from an insight's View service. */
  focusMetric?: InsightMetric;
}

export interface ServiceDetailProps extends ServiceDetailBodyProps {
  trigger: ReactNode;
}

export interface ServiceInsightsProps {
  serviceId: string;
  insights: InsightModel[];
}

export interface DetailTile {
  key: MetricKey | 'rows';
  label: string;
  value: string;
  icon: LucideIcon;
}
