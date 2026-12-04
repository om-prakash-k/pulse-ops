import type {
  DailyUsage,
  ServiceUsage,
  UsageMetrics,
  UsageResponse,
} from '@pulseops/contracts';
import type { UsageRow } from '../mappers/usage.ts';
import type { UsageRepository } from '../repositories/usage.ts';
import type { UsageQuery } from '../validators/usage-query.ts';

export function aggregate(rows: readonly UsageRow[]): UsageMetrics {
  let requests = 0;
  let errors = 0;
  let p95Total = 0;
  let p95Count = 0;
  let costCents = 0;
  let validCostCount = 0;
  for (const row of rows) {
    requests += row.requests;
    errors += row.errors;
    if (row.p95Ms !== null) {
      p95Total += row.p95Ms;
      p95Count++;
    }
    if (row.costCents !== null) {
      costCents += row.costCents;
      validCostCount++;
    }
  }
  return {
    requests,
    errors,
    errorRate: requests ? (errors / requests) * 100 : null,
    meanDailyP95Ms: p95Count ? p95Total / p95Count : null,
    costUsd: validCostCount ? costCents / 100 : null,
    recordCount: rows.length,
    p95Count,
    validCostCount,
  };
}

export function groupBy(rows: readonly UsageRow[], key: 'date' | 'serviceId') {
  const groups = new Map<string, UsageRow[]>();
  for (const row of rows) {
    const group = groups.get(row[key]) ?? [];
    group.push(row);
    groups.set(row[key], group);
  }
  return groups;
}

export function selectUsage(repository: UsageRepository, query: UsageQuery) {
  const {
    from = repository.quality.from,
    to = repository.quality.to,
    service,
    region,
    search,
  } = query;
  const matches = (row: UsageRow) =>
    (!from || row.date >= from) &&
    (!to || row.date <= to) &&
    (!service || row.serviceId === service) &&
    (!region || row.region === region) &&
    (!search || row.serviceId.includes(search) || row.region.includes(search));

  const meta: UsageResponse<unknown>['meta'] = {
    from,
    to,
    service: service ?? null,
    region: region ?? null,
    search: search || null,
    excludedRecordCount: repository.excluded.filter(matches).length,
  };
  return { rows: repository.records.filter(matches), meta };
}

export function trends(rows: readonly UsageRow[]): DailyUsage[] {
  return Array.from(groupBy(rows, 'date'), ([date, group]) => ({
    date,
    ...aggregate(group),
  }));
}

export function services(
  rows: readonly UsageRow[],
  query: UsageQuery,
): ServiceUsage[] {
  const key = query.sortBy ?? 'requests';
  const direction =
    (query.sortOrder ?? (key === 'serviceId' ? 'asc' : 'desc')) === 'asc'
      ? 1
      : -1;
  return Array.from(groupBy(rows, 'serviceId'), ([serviceId, group]) => ({
    serviceId,
    ...aggregate(group),
  })).sort((a, b) => {
    if (key === 'serviceId')
      return direction * a.serviceId.localeCompare(b.serviceId);
    const left = a[key];
    const right = b[key];
    const tie = a.serviceId.localeCompare(b.serviceId);
    if (left === right) return tie;
    if (left === null) return 1;
    if (right === null) return -1;
    return direction * (left - right);
  });
}
