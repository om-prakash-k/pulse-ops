import type {
  AuditRow,
  ConflictGroup,
  QualityRecords,
  QualitySummary,
  UsageResponse,
} from '@pulseops/contracts';
import { z } from 'zod';
import type {
  AuditRowModel,
  QualityRecordsModel,
  SnapshotModel,
} from '../../models/snapshotModel';

type SnapshotDto = Pick<QualitySummary, keyof SnapshotModel>;
const count = z.int().nonnegative();
const snapshotDtoSchema = z.object({
  from: z.iso.date().nullable(),
  to: z.iso.date().nullable(),
  dateCount: count,
  rawRecordCount: count,
  excludedRecordCount: count,
  exactDuplicateCount: count,
  conflictGroupCount: count,
  missingP95Count: count,
  invalidCostCount: count,
  sha256: z.string().regex(/^[a-f0-9]{64}$/i),
  loadedAt: z.iso.datetime(),
}) satisfies z.ZodType<SnapshotDto>;

const snapshotResponseSchema = z.object({
  data: snapshotDtoSchema,
}) satisfies z.ZodType<Pick<UsageResponse<SnapshotDto>, 'data'>>;

export const deserializeSnapshot = (payload: unknown): SnapshotModel => {
  const {
    data: { from, to, loadedAt, ...countsAndChecksum },
  } = snapshotResponseSchema.parse(payload);
  return {
    ...countsAndChecksum,
    from: from === null ? null : new Date(from),
    to: to === null ? null : new Date(to),
    loadedAt: new Date(loadedAt),
  };
};

/** Audit rows keep raw source values, so cost may be negative here. */
const auditRowSchema = z.object({
  date: z.iso.date(),
  service: z.string(),
  region: z.string(),
  requests: count,
  errors: count,
  p95_ms: z.number().nullable(),
  cost_usd: z.number(),
}) satisfies z.ZodType<AuditRow>;

const recordsResponseSchema = z.object({
  data: z.object({
    duplicates: z.array(auditRowSchema),
    conflicts: z.array(
      z.object({
        date: z.iso.date(),
        serviceId: z.string(),
        records: z.array(auditRowSchema),
      }) satisfies z.ZodType<ConflictGroup>,
    ),
  }) satisfies z.ZodType<QualityRecords>,
});

const toAuditRow = ({
  date,
  service,
  region,
  requests,
  errors,
  p95_ms,
  cost_usd,
}: AuditRow): AuditRowModel => ({
  date: new Date(date),
  sourceService: service,
  region,
  requests,
  errors,
  p95Ms: p95_ms,
  costUsd: cost_usd,
});

export const deserializeQualityRecords = (
  payload: unknown,
): QualityRecordsModel => {
  const {
    data: { duplicates, conflicts },
  } = recordsResponseSchema.parse(payload);
  return {
    duplicates: duplicates.map(toAuditRow),
    conflicts: conflicts.map(({ date, serviceId, records }) => ({
      date: new Date(date),
      serviceId,
      records: records.map(toAuditRow),
    })),
  };
};
