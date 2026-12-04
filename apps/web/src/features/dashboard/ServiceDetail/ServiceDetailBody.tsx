import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import {
  formatCount,
  formatMediumDate,
  formatMetric,
} from '../../../lib/format';
import type { MetricKey, UsageFilters } from '../../../models/usageModel';
import { summaryQuery } from '../../../service/usageService';
import { METRIC, METRIC_COPY } from '../../../shared/constants/metrics';
import { EmptyState, ErrorState } from '../../../shared/ui';
import { TrendChart } from '../TrendChart';
import { CONSTANT } from './constant';
import type { ServiceDetailBodyProps } from './interface';

const DETAIL_METRICS: MetricKey[] = [
  'requests',
  'errors',
  'errorRate',
  'meanDailyP95Ms',
  'costUsd',
];

export const ServiceDetailBody = ({
  serviceId,
  filters,
}: ServiceDetailBodyProps) => {
  const serviceFilters = useMemo<UsageFilters>(
    () => ({ ...filters, service: serviceId }),
    [filters, serviceId],
  );
  const { data, isPending, isError, error, refetch } = useQuery(
    summaryQuery(serviceFilters),
  );

  if (isPending)
    return (
      <div className="detail-metrics" role="status">
        <span className="sr-only">{CONSTANT.LOADING}</span>
        {DETAIL_METRICS.map((metric) => (
          <div
            key={metric}
            className="skeleton skeleton--tall"
            aria-hidden="true"
          />
        ))}
      </div>
    );
  if (isError && !data)
    return (
      <ErrorState message={error.message} onRetry={() => void refetch()} />
    );

  const { data: metrics, meta } = data;
  if (!metrics.recordCount) return <EmptyState message={CONSTANT.EMPTY} />;

  return (
    <div className="detail-body">
      {meta.from && meta.to && (
        <p className="widget-meta">
          {formatMediumDate(meta.from)}
          {CONSTANT.RANGE_SEPARATOR}
          {formatMediumDate(meta.to)}
        </p>
      )}
      <dl className="detail-metrics" aria-label={CONSTANT.METRICS}>
        {DETAIL_METRICS.map((metric) => (
          <div
            key={metric}
            className={`detail-metric detail-metric--${metric}`}
          >
            <dt>{METRIC[metric].label}</dt>
            <dd>
              {formatMetric(metric, metrics[metric]) ??
                METRIC_COPY.NOT_ENOUGH_DATA}
            </dd>
          </div>
        ))}
        <div className="detail-metric">
          <dt>{CONSTANT.TRUSTED_ROWS}</dt>
          <dd>{formatCount(metrics.recordCount)}</dd>
        </div>
      </dl>
      <p className="widget-footnote">
        {CONSTANT.COVERAGE_P95} {formatCount(metrics.p95Count)} {CONSTANT.OF}{' '}
        {formatCount(metrics.recordCount)} {CONSTANT.ROWS};{' '}
        {CONSTANT.COVERAGE_COST} {formatCount(metrics.validCostCount)}{' '}
        {CONSTANT.OF} {formatCount(metrics.recordCount)} {CONSTANT.ROWS}.
      </p>
      <TrendChart
        filters={serviceFilters}
        headingLevel="h3"
        headingId={`trend-${serviceId}`}
      />
    </div>
  );
};
