import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { sourceSchema } from '../data/usage-schema.ts';
import type { SourceRow } from '../data/usage-schema.ts';
import { mapUsage } from '../mappers/usage.ts';
import type { UsageRow } from '../mappers/usage.ts';
import type { SourceQuality } from '@pulseops/contracts';

export interface UsageRepository {
  readonly records: readonly UsageRow[];
  readonly excluded: readonly UsageRow[];
  readonly quality: SourceQuality;
}

export function loadUsageRepository(): UsageRepository {
  const bytes = readFileSync(
    new URL('../../../../data/service-usage.json', import.meta.url),
  );
  const source = sourceSchema.parse(JSON.parse(bytes.toString('utf8')));
  const groups = new Map<string, { row: UsageRow; source: SourceRow }[]>();
  const duplicates: SourceRow[] = [];
  const excluded: UsageRow[] = [];
  const seen = new Set<string>();
  const dates = source.map((row) => row.date).sort();

  for (const raw of source) {
    const row = mapUsage(raw);
    const signature = JSON.stringify([
      raw.date,
      raw.service,
      raw.region,
      raw.requests,
      raw.errors,
      raw.p95_ms,
      raw.cost_usd,
    ]);
    if (seen.has(signature)) {
      duplicates.push(raw);
      excluded.push(row);
      continue;
    }
    seen.add(signature);
    const key = `${row.date}:${row.serviceId}`;
    const group = groups.get(key) ?? [];
    group.push({ row, source: raw });
    groups.set(key, group);
  }

  const records: UsageRow[] = [];
  const conflicts: SourceQuality['conflicts'] = [];
  for (const group of groups.values()) {
    const first = group[0];
    if (!first) continue;
    if (group.length === 1) {
      records.push(first.row);
      continue;
    }
    conflicts.push({
      date: first.row.date,
      serviceId: first.row.serviceId,
      records: group.map((entry) => entry.source),
    });
    excluded.push(...group.map((entry) => entry.row));
  }

  return {
    records: records.sort((a, b) => a.date.localeCompare(b.date)),
    excluded,
    quality: {
      rawRecordCount: source.length,
      exactDuplicateCount: duplicates.length,
      conflictGroupCount: conflicts.length,
      excludedRecordCount: excluded.length,
      missingP95Count: source.filter((row) => row.p95_ms === null).length,
      invalidCostCount: source.filter((row) => row.cost_usd < 0).length,
      from: dates[0] ?? null,
      to: dates.at(-1) ?? null,
      dateCount: new Set(dates).size,
      loadedAt: new Date().toISOString(),
      sha256: createHash('sha256').update(bytes).digest('hex'),
      conflicts,
      duplicates,
    },
  };
}
