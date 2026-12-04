export interface SnapshotModel {
  from: Date | null;
  to: Date | null;
  dateCount: number;
  rawRecordCount: number;
  excludedRecordCount: number;
  exactDuplicateCount: number;
  conflictGroupCount: number;
  missingP95Count: number;
  invalidCostCount: number;
  sha256: string;
  /** When the API loaded the source file, not when the data was measured. */
  loadedAt: Date;
}

export interface AuditRowModel {
  date: Date;
  /** Service ID exactly as written in the source, before normalisation. */
  sourceService: string;
  region: string;
  requests: number;
  errors: number;
  p95Ms: number | null;
  costUsd: number;
}

export interface ConflictGroupModel {
  date: Date;
  serviceId: string;
  records: AuditRowModel[];
}

export interface QualityRecordsModel {
  duplicates: AuditRowModel[];
  conflicts: ConflictGroupModel[];
}
