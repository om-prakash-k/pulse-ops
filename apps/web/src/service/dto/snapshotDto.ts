import type { SourceQuality, UsageResponse } from '@pulseops/contracts';
import { z } from 'zod';
import type { SnapshotModel } from '../../models/snapshotModel';

type SnapshotDto = Pick<SourceQuality, keyof SnapshotModel>;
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
}) satisfies z.ZodType<SnapshotDto>;

const snapshotResponseSchema = z.object({
  data: snapshotDtoSchema,
}) satisfies z.ZodType<Pick<UsageResponse<SnapshotDto>, 'data'>>;

export const deserializeSnapshot = (payload: unknown): SnapshotModel => {
  const {
    data: { from, to, ...countsAndChecksum },
  } = snapshotResponseSchema.parse(payload);
  return {
    ...countsAndChecksum,
    from: from === null ? null : new Date(from),
    to: to === null ? null : new Date(to),
  };
};
