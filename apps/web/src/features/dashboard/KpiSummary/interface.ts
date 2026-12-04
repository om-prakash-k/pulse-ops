import type { LucideIcon } from 'lucide-react';
import type { MetricKey } from '../../../models/usageModel';

export interface KpiCardProps {
  metric: MetricKey;
  label: string;
  value: number | null;
  detail: string;
  icon: LucideIcon;
  tone: 'requests' | 'error-rate' | 'latency';
  partial?: boolean;
}
