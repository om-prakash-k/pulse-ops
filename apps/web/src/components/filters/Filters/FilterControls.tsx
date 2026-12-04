import {
  ArrowDownWideNarrow,
  ArrowUpDown,
  ArrowUpNarrowWide,
  CalendarDays,
  Network,
} from 'lucide-react';
import {
  DATE_RANGES,
  defaultSortOrder,
  updateFilters,
} from '../../../hooks/useDashboardFilters';
import { toIsoDate } from '../../../lib/format';
import { SERVICE_SORT_KEYS } from '../../../models/usageModel';
import { Button, Select } from '../../../shared/ui';
import { CONSTANT } from './constant';
import { CustomRange } from './CustomRange';
import type { FilterControlsProps } from './interface';
import { RANGE_LABEL, SORT_LABEL } from './labels';

const isDateRange = (value: string) =>
  DATE_RANGES.find((range) => range === value);
const isSortKey = (value: string) =>
  SERVICE_SORT_KEYS.find((key) => key === value);

export const FilterControls = ({
  state: { service, range, sortBy, sortOrder },
  serviceIds,
  bounds,
  filters,
  sortable,
  stacked = false,
}: FilterControlsProps) => {
  const labelClass = stacked ? 'filter-label' : 'sr-only';
  const ascending = sortOrder === 'asc';
  return (
    <>
      <label className="filter-field">
        <span className={labelClass}>{CONSTANT.SERVICE}</span>
        <Select
          icon={Network}
          value={service ?? ''}
          onChange={({ target: { value } }) =>
            updateFilters({ service: value || null })
          }
        >
          <option value="">{CONSTANT.ALL_SERVICES}</option>
          {serviceIds.map((serviceId) => (
            <option key={serviceId} value={serviceId}>
              {serviceId}
            </option>
          ))}
        </Select>
      </label>
      <label className="filter-field">
        <span className={labelClass}>{CONSTANT.DATE_RANGE}</span>
        <Select
          icon={CalendarDays}
          value={range}
          onChange={({ target: { value } }) => {
            const next = isDateRange(value);
            if (!next) return;
            updateFilters(
              next === 'custom'
                ? { range: next, from: filters.from, to: filters.to }
                : { range: next, from: null, to: null },
            );
          }}
        >
          {DATE_RANGES.map((option) => (
            <option key={option} value={option}>
              {RANGE_LABEL[option]}
            </option>
          ))}
        </Select>
      </label>
      {range === 'custom' && (
        <CustomRange
          from={filters.from}
          to={filters.to}
          min={bounds.from && toIsoDate(bounds.from)}
          max={bounds.to && toIsoDate(bounds.to)}
          stacked={stacked}
        />
      )}
      {sortable && (
        <div className="filter-sort">
          <label className="filter-field">
            <span className={labelClass}>{CONSTANT.SORT_BY}</span>
            <Select
              icon={ArrowUpDown}
              value={sortBy}
              onChange={({ target: { value } }) => {
                const next = isSortKey(value);
                if (next)
                  updateFilters({
                    sortBy: next,
                    sortOrder: defaultSortOrder(next),
                  });
              }}
            >
              {SERVICE_SORT_KEYS.map((key) => (
                <option key={key} value={key}>
                  {SORT_LABEL[key]}
                </option>
              ))}
            </Select>
          </label>
          <Button
            aria-label={CONSTANT.SORT_ASCENDING}
            aria-pressed={ascending}
            onClick={() =>
              updateFilters({ sortOrder: ascending ? 'desc' : 'asc' })
            }
          >
            {ascending ? (
              <ArrowUpNarrowWide size={18} aria-hidden="true" />
            ) : (
              <ArrowDownWideNarrow size={18} aria-hidden="true" />
            )}
          </Button>
        </div>
      )}
    </>
  );
};
