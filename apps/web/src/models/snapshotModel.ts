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
}
