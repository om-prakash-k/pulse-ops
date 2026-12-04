import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { toIsoDate } from '../lib/format';
import type { SnapshotModel } from '../models/snapshotModel';
import type { ServiceSort, UsageFilters } from '../models/usageModel';
import { snapshotQuery } from '../service/dataSourceService';
import { servicesQuery } from '../service/usageService';
import {
  type DashboardFilterState,
  type DateRange,
  updateFilters,
  useDashboardFilters,
} from './useDashboardFilters';

const DAY_MS = 86_400_000;
const PRESET_DAYS: Record<Exclude<DateRange, 'custom'>, number> = {
  '7d': 7,
  '14d': 14,
  '30d': 30,
};
const UNFILTERED: UsageFilters = {
  service: null,
  from: null,
  to: null,
  search: '',
};
const CATALOG_SORT: ServiceSort = { sortBy: 'serviceId', sortOrder: 'asc' };

/** Lists every service in the snapshot for the service selector. */
export const serviceCatalogQuery = servicesQuery(UNFILTERED, CATALOG_SORT);

/** Presets end on the last snapshot date because the dataset is historical, not live. */
const resolveDateRange = (
  { range, from, to }: DashboardFilterState,
  { from: first, to: last }: Pick<SnapshotModel, 'from' | 'to'>,
) => {
  if (!first || !last) return { from: null, to: null };
  const min = toIsoDate(first);
  const max = toIsoDate(last);
  const clamp = (value: string) =>
    value < min ? min : value > max ? max : value;
  if (range === 'custom' && from && to && from <= to)
    return { from: clamp(from), to: clamp(to) };
  const days = PRESET_DAYS[range === 'custom' ? '30d' : range];
  const start = toIsoDate(new Date(last.getTime() - (days - 1) * DAY_MS));
  return { from: start < min ? min : start, to: max };
};

/** Resolves URL state into the API filter contract shared by every widget. */
export const useUsageFilters = () => {
  const urlState = useDashboardFilters();
  const snapshot = useQuery(snapshotQuery);
  const catalog = useQuery(serviceCatalogQuery);
  const serviceIds = useMemo(
    () => catalog.data?.data.map(({ serviceId }) => serviceId) ?? [],
    [catalog.data],
  );
  /**
   * Drops a service the snapshot does not contain, so controls match the data.
   * Waits for the service list: before it loads every ID would look unknown and
   * a shared link would lose its service filter.
   */
  const catalogLoaded = catalog.data !== undefined;
  const state = useMemo<DashboardFilterState>(
    () =>
      catalogLoaded &&
      urlState.service &&
      !serviceIds.includes(urlState.service)
        ? { ...urlState, service: null }
        : urlState,
    [urlState, serviceIds, catalogLoaded],
  );
  const hasUnknownService = state.service !== urlState.service;
  useEffect(() => {
    if (hasUnknownService) updateFilters({ service: null });
  }, [hasUnknownService]);
  const filters = useMemo<UsageFilters | null>(() => {
    if (!snapshot.data || !catalog.data) return null;
    return {
      ...resolveDateRange(state, snapshot.data),
      service: state.service,
      search: state.search.trim(),
    };
  }, [state, snapshot.data, catalog.data]);
  const retry = () => {
    if (snapshot.isError) void snapshot.refetch();
    if (catalog.isError) void catalog.refetch();
  };
  return {
    state,
    filters,
    serviceIds,
    bounds: snapshot.data ?? null,
    error: snapshot.error ?? catalog.error,
    retry,
  };
};
