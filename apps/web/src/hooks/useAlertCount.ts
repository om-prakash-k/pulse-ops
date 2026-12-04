import { useQuery } from '@tanstack/react-query';
import { isAlert } from '../lib/insights';
import type { UsageFilters } from '../models/usageModel';
import { insightsQuery } from '../service/usageService';
import { useUsageFilters } from './useUsageFilters';

/** Placeholder key while filters resolve; the query stays disabled until then. */
const PENDING_FILTERS: UsageFilters = {
  service: null,
  from: null,
  to: null,
  search: '',
};

/** Critical and warning insights for the current filters, for the navigation badge. */
export const useAlertCount = () => {
  const { filters } = useUsageFilters();
  const { data } = useQuery({
    ...insightsQuery(filters ?? PENDING_FILTERS),
    enabled: filters !== null,
  });
  return data?.data.filter(isAlert).length ?? 0;
};
