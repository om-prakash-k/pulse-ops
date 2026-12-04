import { serviceIdSchema } from '../data/usage-schema.ts';
import type { SourceRow } from '../data/usage-schema.ts';

export const mapUsage = ({
  date,
  service,
  region,
  requests,
  errors,
  p95_ms: p95Ms,
  cost_usd: costUsd,
}: SourceRow) => ({
  date,
  serviceId: serviceIdSchema.parse(service.trim().toLowerCase()),
  region,
  requests,
  errors,
  p95Ms,
  costCents: costUsd < 0 ? null : Math.round(costUsd * 100),
});

export type UsageRow = ReturnType<typeof mapUsage>;
