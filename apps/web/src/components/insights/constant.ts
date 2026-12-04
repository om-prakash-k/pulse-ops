import type {
  InsightMetric,
  InsufficientReason,
  ServiceStatus,
} from '../../models/insightModel';

export const STATUS_LABEL: Record<ServiceStatus, string> = {
  critical: 'Critical',
  warning: 'Warning',
  insufficient_data: 'Not enough data',
  stable: 'Stable',
};

export const STATUS_DESCRIPTION: Record<ServiceStatus, string> = {
  critical: 'An increase of at least twice the warning threshold.',
  warning: 'An increase past the warning threshold.',
  insufficient_data:
    'At least one metric could not be compared for this range.',
  stable:
    'No error-rate or latency increase past the thresholds in the last 5 days compared with the 5 before. Other kinds of problem are not checked.',
};

export const METRIC_TITLE: Record<InsightMetric, string> = {
  errorRate: 'Error rate',
  meanDailyP95Ms: 'Mean daily P95 latency',
};

export const REASON_TEXT: Record<InsufficientReason, string> = {
  range_too_short:
    'Choose a range of at least 10 days: the last 5 days are compared with the 5 before.',
  missing_days: 'A day is missing from one of the two 5-day windows.',
  low_volume:
    'Too few requests in one of the windows to judge the error rate reliably.',
  missing_p95: 'A daily P95 value is missing from one of the windows.',
  zero_baseline:
    'The baseline P95 is zero, so a percentage change is undefined.',
};

export const CONSTANT = {
  ROSE_BY: 'rose by',
  NOT_EVALUATED: 'could not be compared',
  CURRENT: 'Last 5 days',
  BASELINE: 'Previous 5 days',
  CHANGE: 'Change',
  VS: 'vs',
  RULE_WARNING: 'Warning from',
  RULE_CRITICAL: 'critical from',
  EVIDENCE: 'Evidence',
  NOT_ENOUGH: 'n/a',
  VIEW_SERVICE: 'View service',
} as const;
