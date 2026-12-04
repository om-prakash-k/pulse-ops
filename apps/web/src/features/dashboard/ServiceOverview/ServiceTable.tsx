import { ArrowDown, ArrowUp, ChevronRight } from 'lucide-react';
import {
  defaultSortOrder,
  updateFilters,
} from '../../../hooks/useDashboardFilters';
import { formatMetric } from '../../../lib/format';
import type { MetricKey, ServiceSortKey } from '../../../models/usageModel';
import { METRIC, METRIC_COPY } from '../../../shared/constants/metrics';
import { ServiceDetail } from '../ServiceDetail';
import { CONSTANT } from './constant';
import type { ServiceListProps } from './interface';

interface Column {
  key: MetricKey;
  /** Lower-priority columns hide on tablet; the detail panel still shows them. */
  secondary?: boolean;
}

const COLUMNS: Column[] = [
  { key: 'requests' },
  { key: 'errors', secondary: true },
  { key: 'errorRate' },
  { key: 'meanDailyP95Ms' },
  { key: 'costUsd', secondary: true },
];

const sortBy = (key: ServiceSortKey, current: ServiceListProps['sort']) =>
  updateFilters(
    key === current.sortBy
      ? { sortOrder: current.sortOrder === 'asc' ? 'desc' : 'asc' }
      : { sortBy: key, sortOrder: defaultSortOrder(key) },
  );

export const ServiceTable = ({ services, filters, sort }: ServiceListProps) => {
  const header = (key: ServiceSortKey, label: string, className = '') => {
    const active = sort.sortBy === key;
    const Arrow = sort.sortOrder === 'asc' ? ArrowUp : ArrowDown;
    return (
      <th
        key={key}
        scope="col"
        className={className}
        aria-sort={
          active
            ? sort.sortOrder === 'asc'
              ? 'ascending'
              : 'descending'
            : 'none'
        }
      >
        <button
          type="button"
          className="sort-header"
          onClick={() => sortBy(key, sort)}
        >
          {label}
          {active && <Arrow size={14} aria-hidden="true" />}
        </button>
      </th>
    );
  };

  return (
    <div className="table-scroll">
      <table className="service-table">
        <caption className="sr-only">{CONSTANT.TABLE_CAPTION}</caption>
        <thead>
          <tr>
            {header('serviceId', CONSTANT.SERVICE)}
            {COLUMNS.map(({ key, secondary }) =>
              header(key, METRIC[key].label, secondary ? 'col-secondary' : ''),
            )}
          </tr>
        </thead>
        <tbody>
          {services.map((service) => (
            <tr key={service.serviceId}>
              <th scope="row">
                <ServiceDetail
                  serviceId={service.serviceId}
                  filters={filters}
                  trigger={
                    <button
                      type="button"
                      className="service-link"
                      aria-label={`${CONSTANT.DETAILS_FOR} ${service.serviceId}`}
                    >
                      <span>{service.serviceId}</span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  }
                />
              </th>
              {COLUMNS.map(({ key, secondary }) => (
                <td
                  key={key}
                  className={secondary ? 'col-secondary' : undefined}
                >
                  {formatMetric(key, service[key]) ?? (
                    <span className="muted">{METRIC_COPY.NO_DATA}</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
