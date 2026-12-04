import type {
  DailyUsage,
  ServiceTrend,
  ServiceUsage,
  UsageMetrics,
  UsageResponse,
} from '@pulseops/contracts';
import type { UsageRow } from '../mappers/usage.ts';
import type { UsageRepository } from '../repositories/interface.ts';
import type { UsageQuery } from '../validators/usage-query.ts';

export const aggregate = (rows: readonly UsageRow[]): UsageMetrics => {
  let requests = 0;
  let errors = 0;
  let p95Total = 0;
  let p95Count = 0;
  let costCents = 0;
  let validCostCount = 0;
  for (const {
    requests: rowRequests,
    errors: rowErrors,
    p95Ms,
    costCents: rowCostCents,
  } of rows) {
    requests += rowRequests;
    errors += rowErrors;
    if (p95Ms !== null) {
      p95Total += p95Ms;
      p95Count++;
    }
    if (rowCostCents !== null) {
      costCents += rowCostCents;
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
};

export const groupBy = (
  rows: readonly UsageRow[],
  key: 'date' | 'serviceId',
) => {
  const groups = new Map<string, UsageRow[]>();
  for (const row of rows) {
    const group = groups.get(row[key]) ?? [];
    group.push(row);
    groups.set(row[key], group);
  }
  return groups;
};

export const selectUsage = (
  { records, excluded, quality }: UsageRepository,
  query: UsageQuery,
) => {
  const {
    from = quality.from,
    to = quality.to,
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
    excludedRecordCount: excluded.filter(matches).length,
  };
  return { rows: records.filter(matches), meta };
};

export const trends = (rows: readonly UsageRow[]): DailyUsage[] => {
  return Array.from(groupBy(rows, 'date'), ([date, group]) => ({
    date,
    ...aggregate(group),
  }));
};

/** One date-ordered daily series per service, in service ID order. */
export const serviceTrends = (rows: readonly UsageRow[]): ServiceTrend[] =>
  Array.from(groupBy(rows, 'serviceId'), ([serviceId, group]) => ({
    serviceId,
    days: trends(group),
  })).sort((a, b) => a.serviceId.localeCompare(b.serviceId));

export const services = (
  rows: readonly UsageRow[],
  query: UsageQuery,
): ServiceUsage[] => {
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
};
