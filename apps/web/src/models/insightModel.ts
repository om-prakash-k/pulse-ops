import type { InsufficientReason, UsageInsight } from '@pulseops/contracts';

export type InsightMetric = UsageInsight['metric'];
export type InsightSeverity = UsageInsight['status'];
/** Per-service status: the worst insight, or `stable` when no rule fired. */
export type ServiceStatus = InsightSeverity | 'stable';
export type { InsufficientReason };

export interface DateWindowModel {
  from: Date;
  to: Date;
}

export interface InsightModel {
  serviceId: string;
  metric: InsightMetric;
  currentWindow: DateWindowModel;
  baselineWindow: DateWindowModel;
  current: number | null;
  baseline: number | null;
  /** Percentage points for error rate; relative percent for mean daily P95. */
  change: number | null;
  status: InsightSeverity;
  threshold: { warning: number; critical: number };
  reason: InsufficientReason | null;
}
