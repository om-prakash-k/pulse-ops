import { serviceIdSchema } from '../data/usage-schema.ts';
import type { SourceRow } from '../data/usage-schema.ts';

export function mapUsage(row: SourceRow) {
  return {
    date: row.date,
    serviceId: serviceIdSchema.parse(row.service.trim().toLowerCase()),
    region: row.region,
    requests: row.requests,
    errors: row.errors,
    p95Ms: row.p95_ms,
    costCents: row.cost_usd < 0 ? null : Math.round(row.cost_usd * 100),
  };
}

export type UsageRow = ReturnType<typeof mapUsage>;
