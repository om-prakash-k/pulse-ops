import { ArrowDown, ArrowUp, ChevronRight } from 'lucide-react';
import { Sparkline } from '../../../components/charts';
import {
  defaultSortOrder,
  updateFilters,
} from '../../../hooks/useDashboardFilters';
import { formatMetric } from '../../../lib/format';
import type { ServiceSortKey } from '../../../models/usageModel';
import { METRIC, METRIC_COPY } from '../../../shared/constants/metrics';
import { ServiceDetail } from '../../../components/services/ServiceDetail';
import { CONSTANT } from './constant';
import type { ServiceListProps } from './interface';
import { Meter, ServiceName, ServiceStatusCell } from './parts';

const sortBy = (key: ServiceSortKey, current: ServiceListProps['sort']) =>
  updateFilters(
    key === current.sortBy
      ? { sortOrder: current.sortOrder === 'asc' ? 'desc' : 'asc' }
      : { sortBy: key, sortOrder: defaultSortOrder(key) },
  );

const Missing = () => <span className="muted">{METRIC_COPY.NO_DATA}</span>;

export const ServiceTable = ({
  services,
  filters,
  sort,
  series,
  statuses,
  scale,
}: ServiceListProps) => {
  const header = (key: ServiceSortKey, label: string, className = '') => {
    const active = sort.sortBy === key;
    const Arrow = sort.sortOrder === 'asc' ? ArrowUp : ArrowDown;
    return (
      <th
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
            <th scope="col" className="col-status">
              {CONSTANT.STATUS}
            </th>
            <th scope="col" className="col-secondary col-trend">
              {CONSTANT.TREND}
            </th>
            {header('requests', METRIC.requests.label)}
            {header('errors', METRIC.errors.label, 'col-secondary')}
            {header('errorRate', METRIC.errorRate.label)}
            {header('meanDailyP95Ms', METRIC.meanDailyP95Ms.label)}
            {header('costUsd', METRIC.costUsd.label, 'col-secondary')}
          </tr>
        </thead>
        <tbody>
          {services.map((service) => {
            const { serviceId, requests, errors, errorRate } = service;
            return (
              <tr key={serviceId}>
                <th scope="row">
                  <ServiceDetail
                    serviceId={serviceId}
                    filters={filters}
                    trigger={
                      <button
                        type="button"
                        className="service-link"
                        aria-label={`${CONSTANT.DETAILS_FOR} ${serviceId}`}
                      >
                        <ServiceName service={service} />
                        <ChevronRight
                          className="service-link-arrow"
                          size={16}
                          aria-hidden="true"
                        />
                      </button>
                    }
                  />
                </th>
                <td className="col-status">
                  <ServiceStatusCell status={statuses.get(serviceId)} />
                </td>
                <td className="col-secondary col-trend">
                  <span className="table-sparkline">
                    <Sparkline
                      values={series.get(serviceId) ?? []}
                      color="var(--chart-requests)"
                    />
                  </span>
                </td>
                <td>
                  <span className="metric-cell">
                    {formatMetric('requests', requests)}
                    <Meter
                      value={requests}
                      max={scale.requests}
                      tone="requests"
                    />
                  </span>
                </td>
                <td className="col-secondary">
                  {formatMetric('errors', errors)}
                </td>
                <td>
                  <span className="metric-cell">
                    {formatMetric('errorRate', errorRate) ?? <Missing />}
                    <Meter
                      value={errorRate}
                      max={scale.errorRate}
                      tone="error-rate"
                    />
                  </span>
                </td>
                <td>
                  {formatMetric('meanDailyP95Ms', service.meanDailyP95Ms) ?? (
                    <Missing />
                  )}
                </td>
                <td className="col-secondary">
                  {formatMetric('costUsd', service.costUsd) ?? <Missing />}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
