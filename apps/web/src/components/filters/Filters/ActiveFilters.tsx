import { X } from 'lucide-react';
import {
  DEFAULT_FILTER_STATE,
  type DashboardFilterState,
  defaultSortOrder,
  updateFilters,
} from '../../../hooks/useDashboardFilters';
import { formatShortDate } from '../../../lib/format';
import { CONSTANT } from './constant';
import type { ActiveFiltersProps } from './interface';
import { RANGE_LABEL, SORT_LABEL } from './labels';

interface Chip {
  key: string;
  label: string;
  remove: () => void;
}

const SORT_DEFAULTS: Partial<DashboardFilterState> = {
  sortBy: DEFAULT_FILTER_STATE.sortBy,
  sortOrder: DEFAULT_FILTER_STATE.sortOrder,
};

/** Counts the filters that live behind the mobile filter trigger. */
export const countSheetFilters = (
  { service, range, sortBy, sortOrder }: DashboardFilterState,
  sortable: boolean,
) =>
  [
    service !== null,
    range !== DEFAULT_FILTER_STATE.range,
    sortable && isCustomSort(sortBy, sortOrder),
  ].filter(Boolean).length;

const isCustomSort = (
  sortBy: DashboardFilterState['sortBy'],
  sortOrder: DashboardFilterState['sortOrder'],
) =>
  sortBy !== DEFAULT_FILTER_STATE.sortBy ||
  sortOrder !== defaultSortOrder(sortBy);

export const ActiveFilters = ({
  state: { service, range, search, sortBy, sortOrder },
  filters: { from, to },
  sortable,
  onClearSearch,
}: ActiveFiltersProps) => {
  const chips: Chip[] = [];
  if (service)
    chips.push({
      key: 'service',
      label: `${CONSTANT.SERVICE}: ${service}`,
      remove: () => updateFilters({ service: null }),
    });
  if (range !== DEFAULT_FILTER_STATE.range)
    chips.push({
      key: 'range',
      label:
        range === 'custom' && from && to
          ? `${formatShortDate(new Date(from))}${CONSTANT.RANGE_LABEL_SEPARATOR}${formatShortDate(new Date(to))}`
          : RANGE_LABEL[range],
      remove: () =>
        updateFilters({
          range: DEFAULT_FILTER_STATE.range,
          from: null,
          to: null,
        }),
    });
  if (search)
    chips.push({
      key: 'search',
      label: `${CONSTANT.SEARCH_CHIP}: “${search}”`,
      remove: onClearSearch,
    });
  if (sortable && isCustomSort(sortBy, sortOrder))
    chips.push({
      key: 'sort',
      label: `${CONSTANT.SORTED_BY} ${SORT_LABEL[sortBy]}, ${
        sortOrder === 'asc' ? CONSTANT.ASCENDING : CONSTANT.DESCENDING
      }`,
      remove: () => updateFilters(SORT_DEFAULTS),
    });

  if (!chips.length) return null;
  return (
    <ul className="filter-chips" aria-label={CONSTANT.ACTIVE_FILTERS}>
      {chips.map(({ key, label, remove }) => (
        <li key={key}>
          <button
            type="button"
            className="chip"
            aria-label={`${CONSTANT.REMOVE_FILTER}: ${label}`}
            onClick={remove}
          >
            <span>{label}</span>
            <X size={14} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
};
