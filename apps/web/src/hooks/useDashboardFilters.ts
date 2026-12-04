import { useMemo, useSyncExternalStore } from 'react';
import { z } from 'zod';
import {
  SERVICE_SORT_KEYS,
  type ServiceSortKey,
  type SortOrder,
} from '../models/usageModel';

export const DATE_RANGES = ['7d', '14d', '30d', 'custom'] as const;
export type DateRange = (typeof DATE_RANGES)[number];

/** Shareable dashboard state kept in the URL query string. */
export interface DashboardFilterState {
  service: string | null;
  range: DateRange;
  from: string | null;
  to: string | null;
  search: string;
  sortBy: ServiceSortKey;
  sortOrder: SortOrder;
}

export const defaultSortOrder = (sortBy: ServiceSortKey): SortOrder =>
  sortBy === 'serviceId' ? 'asc' : 'desc';

export const DEFAULT_FILTER_STATE: DashboardFilterState = {
  service: null,
  range: '30d',
  from: null,
  to: null,
  search: '',
  sortBy: 'requests',
  sortOrder: 'desc',
};

const PARAM = {
  service: 'service',
  range: 'range',
  from: 'from',
  to: 'to',
  search: 'q',
  sortBy: 'sort',
  sortOrder: 'order',
} as const satisfies Record<keyof DashboardFilterState, string>;

const FILTER_CHANGE_EVENT = 'pulseops:filters';

const urlStateSchema = z.object({
  service: z
    .string()
    .regex(/^[a-z0-9-]{1,64}$/)
    .nullable()
    .catch(null),
  range: z.enum(DATE_RANGES).catch(DEFAULT_FILTER_STATE.range),
  from: z.iso.date().nullable().catch(null),
  to: z.iso.date().nullable().catch(null),
  search: z.string().max(100).catch(''),
  sortBy: z.enum(SERVICE_SORT_KEYS).catch(DEFAULT_FILTER_STATE.sortBy),
  sortOrder: z.enum(['asc', 'desc']).nullable().catch(null),
});

const parseFilterState = (query: string): DashboardFilterState => {
  const params = new URLSearchParams(query);
  const { sortOrder, ...state } = urlStateSchema.parse({
    service: params.get(PARAM.service),
    range: params.get(PARAM.range),
    from: params.get(PARAM.from),
    to: params.get(PARAM.to),
    search: params.get(PARAM.search) ?? '',
    sortBy: params.get(PARAM.sortBy),
    sortOrder: params.get(PARAM.sortOrder),
  });
  const custom = state.range === 'custom';
  return {
    ...state,
    from: custom ? state.from : null,
    to: custom ? state.to : null,
    sortOrder: sortOrder ?? defaultSortOrder(state.sortBy),
  };
};

const serializeFilterState = (state: DashboardFilterState) => {
  const params = new URLSearchParams();
  const { service, range, from, to, search, sortBy, sortOrder } = state;
  if (service) params.set(PARAM.service, service);
  if (range !== DEFAULT_FILTER_STATE.range) params.set(PARAM.range, range);
  if (range === 'custom' && from) params.set(PARAM.from, from);
  if (range === 'custom' && to) params.set(PARAM.to, to);
  if (search) params.set(PARAM.search, search);
  if (sortBy !== DEFAULT_FILTER_STATE.sortBy) params.set(PARAM.sortBy, sortBy);
  if (sortOrder !== defaultSortOrder(sortBy))
    params.set(PARAM.sortOrder, sortOrder);
  return params.toString();
};

const subscribe = (onChange: () => void) => {
  window.addEventListener('popstate', onChange);
  window.addEventListener(FILTER_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(FILTER_CHANGE_EVENT, onChange);
  };
};

const readQuery = () => window.location.search;

const writeFilterState = (state: DashboardFilterState) => {
  const { pathname, search, hash } = window.location;
  const query = serializeFilterState(state);
  const nextSearch = query ? `?${query}` : '';
  if (nextSearch === search) return;
  window.history.replaceState(
    window.history.state,
    '',
    `${pathname}${nextSearch}${hash}`,
  );
  window.dispatchEvent(new Event(FILTER_CHANGE_EVENT));
};

export const updateFilters = (patch: Partial<DashboardFilterState>) =>
  writeFilterState({ ...parseFilterState(readQuery()), ...patch });

export const resetFilters = () => writeFilterState(DEFAULT_FILTER_STATE);

export const useDashboardFilters = () => {
  const query = useSyncExternalStore(subscribe, readQuery);
  return useMemo(() => parseFilterState(query), [query]);
};
