import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { MetricKey, UsageFilters } from '../../../models/usageModel';

export interface ServiceDetailBodyProps {
  serviceId: string;
  filters: UsageFilters;
}

export interface ServiceDetailProps extends ServiceDetailBodyProps {
  trigger: ReactNode;
}

export interface DetailTile {
  key: MetricKey | 'rows';
  label: string;
  value: string;
  icon: LucideIcon;
}
