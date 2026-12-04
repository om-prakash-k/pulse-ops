export const CONSTANT = {
  TITLE: 'Insights',
  DESCRIPTION:
    'Services getting worse, found by fixed rules and shown with the evidence behind each one.',
  LOADING: 'Loading insights',
  SUMMARY: 'Insight summary',
  CRITICAL: 'Critical',
  WARNING: 'Warning',
  NOT_ENOUGH: 'Not enough data',
  ACTIVE: 'active',
  CHECKS: 'metric checks',
  ALERTS_HEADING: 'Getting worse',
  NO_ALERTS_TITLE: 'No deterioration detected',
  NO_ALERTS_BODY:
    'No service crossed an error-rate or latency threshold in the last 5 days compared with the 5 before.',
  STABLE_COUNT: 'services stable',
  UNKNOWN_TITLE: 'Recent change cannot be judged',
  UNKNOWN_BODY: 'Some metrics could not be compared for this range.',
  OF: 'of',
  RULES_HEADING: 'How insights are found',
  RULES_WINDOW: 'Compares the last 5 days of the selected range',
  RULES_WINDOW_WITH: 'with the 5 days before',
  RULES_ERROR_RATE:
    'Error rate: change in percentage points, with enough requests in both windows.',
  RULES_LATENCY:
    'Mean daily P95: relative change, with a P95 value on every day of both windows.',
  RULES_SEVERITY:
    'Critical means at least twice the warning threshold. Missing values are never treated as zero.',
  RULES_SOURCE: 'Thresholds are set in the API configuration.',
  INSUFFICIENT_HEADING: 'Could not be compared',
  SERVICE: 'Service',
  METRIC: 'Metric',
  REASON: 'Reason',
} as const;
