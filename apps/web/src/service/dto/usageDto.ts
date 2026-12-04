import type {
  DailyUsage,
  ServiceTrend,
  ServiceUsage,
  UsageInsight,
  UsageMetrics,
  UsageResponse,
} from '@pulseops/contracts';
import { z } from 'zod';
import type { InsightModel } from '../../models/insightModel';
import type {
  DailyUsageModel,
  ServiceSort,
  ServiceTrendModel,
  ServiceUsageModel,
  UsageFilters,
  UsageMetricsModel,
  UsageResultModel,
} from '../../models/usageModel';

type UsageMetaDto = Omit<UsageResponse<unknown>['meta'], 'region'>;
type UsageParamsDto = Partial<
  Record<'service' | 'from' | 'to' | 'search' | 'sortBy' | 'sortOrder', string>
>;

const count = z.int().nonnegative();
const measurement = z.number().nonnegative().nullable();
const metricsShape = {
  requests: count,
  errors: count,
  errorRate: measurement,
  meanDailyP95Ms: measurement,
  costUsd: measurement,
  recordCount: count,
  p95Count: count,
  validCostCount: count,
};

const metricsSchema = z.object(metricsShape) satisfies z.ZodType<UsageMetrics>;
const dailySchema = z.object({
  ...metricsShape,
  date: z.iso.date(),
}) satisfies z.ZodType<DailyUsage>;
const serviceSchema = z.object({
  ...metricsShape,
  serviceId: z.string().min(1),
}) satisfies z.ZodType<ServiceUsage>;
const metaSchema = z.object({
  from: z.iso.date().nullable(),
  to: z.iso.date().nullable(),
  service: z.string().nullable(),
  search: z.string().nullable(),
  excludedRecordCount: count,
}) satisfies z.ZodType<UsageMetaDto>;

const toDate = (value: string | null) =>
  value === null ? null : new Date(value);

const deserializeResponse =
  <Dto, Model>(data: z.ZodType<Dto>, map: (dto: Dto) => Model) =>
  (payload: unknown): UsageResultModel<Model> => {
    const { data: dto, meta } = z
      .object({ data, meta: metaSchema })
      .parse(payload);
    return {
      data: map(dto),
      meta: { ...meta, from: toDate(meta.from), to: toDate(meta.to) },
    };
  };

export const deserializeSummary = deserializeResponse(
  metricsSchema,
  (metrics): UsageMetricsModel => metrics,
);

const toDailyModels = (days: DailyUsage[]): DailyUsageModel[] =>
  days
    .map(({ date, ...metrics }) => ({ ...metrics, date: new Date(date) }))
    .sort((left, right) => left.date.getTime() - right.date.getTime());

export const deserializeTrends = deserializeResponse(
  z.array(dailySchema),
  toDailyModels,
);

export const deserializeServiceTrends = deserializeResponse(
  z.array(
    z.object({
      serviceId: z.string().min(1),
      days: z.array(dailySchema),
    }) satisfies z.ZodType<ServiceTrend>,
  ),
  (series): ServiceTrendModel[] =>
    series.map(({ serviceId, days }) => ({
      serviceId,
      days: toDailyModels(days),
    })),
);

export const deserializeServices = deserializeResponse(
  z.array(serviceSchema),
  (services): ServiceUsageModel[] => services,
);

const windowSchema = z.object({ from: z.iso.date(), to: z.iso.date() });
const insightSchema = z.object({
  serviceId: z.string().min(1),
  metric: z.enum(['errorRate', 'meanDailyP95Ms']),
  currentWindow: windowSchema,
  baselineWindow: windowSchema,
  current: measurement,
  baseline: measurement,
  change: z.number().nullable(),
  status: z.enum(['critical', 'warning', 'insufficient_data']),
  threshold: z.object({ warning: z.number(), critical: z.number() }),
  reason: z
    .enum([
      'range_too_short',
      'missing_days',
      'low_volume',
      'missing_p95',
      'zero_baseline',
    ])
    .nullable(),
}) satisfies z.ZodType<UsageInsight>;

const toWindow = ({ from, to }: { from: string; to: string }) => ({
  from: new Date(from),
  to: new Date(to),
});

export const deserializeInsights = deserializeResponse(
  z.array(insightSchema),
  (insights): InsightModel[] =>
    insights.map(({ currentWindow, baselineWindow, ...insight }) => ({
      ...insight,
      currentWindow: toWindow(currentWindow),
      baselineWindow: toWindow(baselineWindow),
    })),
);

export const serializeUsageParams = (
  { service, from, to, search }: UsageFilters,
  sort?: ServiceSort,
): UsageParamsDto => {
  const params: UsageParamsDto = {};
  const trimmedSearch = search.trim();
  if (service) params.service = service;
  if (from) params.from = from;
  if (to) params.to = to;
  if (trimmedSearch) params.search = trimmedSearch;
  if (sort) {
    params.sortBy = sort.sortBy;
    params.sortOrder = sort.sortOrder;
  }
  return params;
};
