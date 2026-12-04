import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import type {
  ServiceSort,
  UsageFilters,
  UsageResultModel,
} from '../models/usageModel';
import { SERVICE_MESSAGE } from '../shared/constants/messages';
import { API_ROUTE } from '../shared/constants/routes';
import {
  deserializeInsights,
  deserializeServices,
  deserializeServiceTrends,
  deserializeSummary,
  deserializeTrends,
  serializeUsageParams,
} from './dto/usageDto';
import { handleServiceError, http } from './http';

interface UsageRequest<T> {
  route: string;
  filters: UsageFilters;
  sort?: ServiceSort;
  deserialize: (payload: unknown) => UsageResultModel<T>;
  message: string;
  signal: AbortSignal;
}

const getUsage = async <T>({
  route,
  filters,
  sort,
  deserialize,
  message,
  signal,
}: UsageRequest<T>): Promise<UsageResultModel<T>> => {
  try {
    const { data } = await http.get<unknown>(route, {
      params: serializeUsageParams(filters, sort),
      signal,
    });
    return deserialize(data);
  } catch (cause) {
    return handleServiceError(cause, message);
  }
};

/** The snapshot is fixed, so results stay fresh and previous data stays visible while a new filter loads. */
const usageQueryDefaults = {
  staleTime: Infinity,
  retry: false,
  placeholderData: keepPreviousData,
} as const;

export const summaryQuery = (filters: UsageFilters) =>
  queryOptions({
    ...usageQueryDefaults,
    queryKey: ['usage', 'summary', filters] as const,
    queryFn: ({ signal }) =>
      getUsage({
        route: API_ROUTE.SUMMARY,
        filters,
        deserialize: deserializeSummary,
        message: SERVICE_MESSAGE.SUMMARY_LOAD_ERROR,
        signal,
      }),
  });

export const trendsQuery = (filters: UsageFilters) =>
  queryOptions({
    ...usageQueryDefaults,
    queryKey: ['usage', 'trends', filters] as const,
    queryFn: ({ signal }) =>
      getUsage({
        route: API_ROUTE.TRENDS,
        filters,
        deserialize: deserializeTrends,
        message: SERVICE_MESSAGE.TRENDS_LOAD_ERROR,
        signal,
      }),
  });

/** Deterministic deterioration evidence, ordered critical → warning → not enough data. */
export const insightsQuery = (filters: UsageFilters) =>
  queryOptions({
    ...usageQueryDefaults,
    queryKey: ['usage', 'insights', filters] as const,
    queryFn: ({ signal }) =>
      getUsage({
        route: API_ROUTE.INSIGHTS,
        filters,
        deserialize: deserializeInsights,
        message: SERVICE_MESSAGE.INSIGHTS_LOAD_ERROR,
        signal,
      }),
  });

/** One request for every service's daily series, instead of one per service. */
export const serviceTrendsQuery = (filters: UsageFilters) =>
  queryOptions({
    ...usageQueryDefaults,
    queryKey: ['usage', 'service-trends', filters] as const,
    queryFn: ({ signal }) =>
      getUsage({
        route: API_ROUTE.SERVICE_TRENDS,
        filters,
        deserialize: deserializeServiceTrends,
        message: SERVICE_MESSAGE.SERVICE_TRENDS_LOAD_ERROR,
        signal,
      }),
  });

export const servicesQuery = (filters: UsageFilters, sort: ServiceSort) =>
  queryOptions({
    ...usageQueryDefaults,
    queryKey: ['usage', 'services', filters, sort] as const,
    queryFn: ({ signal }) =>
      getUsage({
        route: API_ROUTE.SERVICES,
        filters,
        sort,
        deserialize: deserializeServices,
        message: SERVICE_MESSAGE.SERVICES_LOAD_ERROR,
        signal,
      }),
  });
