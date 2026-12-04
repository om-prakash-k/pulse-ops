export interface UsageMetrics {
  requests: number;
  errors: number;
  errorRate: number | null;
  meanDailyP95Ms: number | null;
  costUsd: number | null;
  recordCount: number;
  p95Count: number;
  validCostCount: number;
}

export interface UsageResponse<T> {
  data: T;
  meta: {
    from: string | null;
    to: string | null;
    service: string | null;
    region: string | null;
    search: string | null;
    excludedRecordCount: number;
  };
}

export interface DailyUsage extends UsageMetrics {
  date: string;
}

export interface ServiceUsage extends UsageMetrics {
  serviceId: string;
}

/** Why a metric could not be evaluated, so the UI can explain it. */
export type InsufficientReason =
  | 'range_too_short'
  | 'missing_days'
  | 'low_volume'
  | 'missing_p95'
  | 'zero_baseline';

export interface UsageInsight {
  serviceId: string;
  metric: 'errorRate' | 'meanDailyP95Ms';
  currentWindow: { from: string; to: string };
  baselineWindow: { from: string; to: string };
  current: number | null;
  baseline: number | null;
  /** Percentage points for error rate; relative percent for mean daily P95. */
  change: number | null;
  status: 'critical' | 'warning' | 'insufficient_data';
  /** Increase that raises a warning and a critical alert, in the same unit as `change`. */
  threshold: { warning: number; critical: number };
  reason: InsufficientReason | null;
}

/** Daily metrics for one service, used for per-service sparklines. */
export interface ServiceTrend {
  serviceId: string;
  days: DailyUsage[];
}

export interface AuditRow {
  date: string;
  service: string;
  region: string;
  requests: number;
  errors: number;
  p95_ms: number | null;
  cost_usd: number;
}

export interface SourceQuality {
  rawRecordCount: number;
  exactDuplicateCount: number;
  conflictGroupCount: number;
  excludedRecordCount: number;
  missingP95Count: number;
  invalidCostCount: number;
  from: string | null;
  to: string | null;
  dateCount: number;
  loadedAt: string;
  sha256: string;
  duplicates: AuditRow[];
  conflicts: ConflictGroup[];
}

export interface ConflictGroup {
  date: string;
  serviceId: string;
  records: AuditRow[];
}

/** `GET /quality`: source-wide counts and metadata, without audit rows. */
export type QualitySummary = Omit<SourceQuality, 'duplicates' | 'conflicts'>;

/** `GET /quality/records`: the audit rows behind the duplicate and conflict counts. */
export type QualityRecords = Pick<SourceQuality, 'duplicates' | 'conflicts'>;

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details: { path: string; message: string }[];
  };
}
