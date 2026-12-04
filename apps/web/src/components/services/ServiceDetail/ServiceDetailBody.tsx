import { useQuery } from '@tanstack/react-query';
import {
  CalendarDays,
  CircleDollarSign,
  Layers,
  OctagonAlert,
  Rows3,
  TriangleAlert,
  Zap,
} from 'lucide-react';
import { useMemo } from 'react';
import { ChartSkeleton } from '../../../components/charts';
import { TrendChart } from '../../../components/charts/TrendChart';
import {
  formatCount,
  formatMediumDate,
  formatMetric,
} from '../../../lib/format';
import { isAlert } from '../../../lib/insights';
import type { UsageFilters } from '../../../models/usageModel';
import { insightsQuery, summaryQuery } from '../../../service/usageService';
import { ServiceInsights } from './ServiceInsights';
import { METRIC, METRIC_COPY } from '../../../shared/constants/metrics';
import { Badge, EmptyState, ErrorState } from '../../../shared/ui';
import { CONSTANT } from './constant';
import type { DetailTile, ServiceDetailBodyProps } from './interface';

const TILE_METRICS = [
  { key: 'requests', icon: Layers },
  { key: 'errors', icon: OctagonAlert },
  { key: 'errorRate', icon: TriangleAlert },
  { key: 'meanDailyP95Ms', icon: Zap },
  { key: 'costUsd', icon: CircleDollarSign },
] as const satisfies readonly Omit<DetailTile, 'label' | 'value'>[];

const TILE_COUNT = TILE_METRICS.length + 1;

export const ServiceDetailBody = ({
  serviceId,
  filters,
  focusMetric,
}: ServiceDetailBodyProps) => {
  const serviceFilters = useMemo<UsageFilters>(
    () => ({ ...filters, service: serviceId }),
    [filters, serviceId],
  );
  const { data, isPending, isError, error, refetch } = useQuery(
    summaryQuery(serviceFilters),
  );
  // Same key as the dashboard and insights page, so this is usually a cache hit.
  const { data: insightResult } = useQuery(insightsQuery(filters));
  const insights = useMemo(
    () =>
      insightResult?.data.filter((insight) => insight.serviceId === serviceId),
    [insightResult, serviceId],
  );
  const alerts = insights?.filter(isAlert) ?? [];
  const focusAlert =
    alerts.find(({ metric }) => metric === focusMetric) ?? alerts[0];

  if (isPending)
    return (
      <div className="detail-body" role="status">
        <span className="sr-only">{CONSTANT.LOADING}</span>
        <div className="skeleton skeleton--chip" aria-hidden="true" />
        <div className="detail-metrics" aria-hidden="true">
          {Array.from({ length: TILE_COUNT }, (_, index) => (
            <div key={index} className="skeleton skeleton--tile" />
          ))}
        </div>
        <ChartSkeleton height={280} />
      </div>
    );
  if (isError && !data)
    return (
      <ErrorState message={error.message} onRetry={() => void refetch()} />
    );

  const { data: metrics, meta } = data;
  if (!metrics.recordCount) return <EmptyState message={CONSTANT.EMPTY} />;

  const tiles: DetailTile[] = [
    ...TILE_METRICS.map(({ key, icon }) => ({
      key,
      label: METRIC[key].label,
      value: formatMetric(key, metrics[key]) ?? METRIC_COPY.NOT_ENOUGH_DATA,
      icon,
    })),
    {
      key: 'rows',
      label: CONSTANT.TRUSTED_ROWS,
      value: formatCount(metrics.recordCount),
      icon: Rows3,
    },
  ];
  const p95Complete = metrics.p95Count === metrics.recordCount;
  const costComplete = metrics.validCostCount === metrics.recordCount;

  return (
    <div className="detail-body">
      <div className="detail-chips">
        {meta.from && meta.to && (
          <span className="detail-chip">
            <CalendarDays size={14} aria-hidden="true" />
            {formatMediumDate(meta.from)}
            {CONSTANT.RANGE_SEPARATOR}
            {formatMediumDate(meta.to)}
          </span>
        )}
        <Badge>{CONSTANT.SNAPSHOT}</Badge>
      </div>
      <dl className="detail-metrics" aria-label={CONSTANT.METRICS}>
        {tiles.map(({ key, label, value, icon: Icon }) => (
          <div key={key} className={`detail-metric detail-metric--${key}`}>
            <dt>
              <Icon size={16} aria-hidden="true" />
              {label}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="detail-coverage" aria-label={CONSTANT.COVERAGE}>
        <Badge tone={p95Complete ? 'healthy' : 'warning'}>
          {CONSTANT.P95_COVERAGE} {formatCount(metrics.p95Count)} {CONSTANT.OF}{' '}
          {formatCount(metrics.recordCount)} {CONSTANT.ROWS}
        </Badge>
        <Badge tone={costComplete ? 'healthy' : 'warning'}>
          {CONSTANT.COST_COVERAGE} {formatCount(metrics.validCostCount)}{' '}
          {CONSTANT.OF} {formatCount(metrics.recordCount)} {CONSTANT.ROWS}
        </Badge>
      </div>
      {insights && (
        <ServiceInsights serviceId={serviceId} insights={insights} />
      )}
      <section className="detail-panel" aria-labelledby={`trend-${serviceId}`}>
        <TrendChart
          // Remount when insight data arrives so the chart opens on the alert metric.
          key={`${focusAlert?.metric ?? 'requests'}`}
          filters={serviceFilters}
          headingLevel="h3"
          headingId={`trend-${serviceId}`}
          initialMetric={focusAlert?.metric ?? 'requests'}
          {...(focusAlert && {
            windows: {
              baseline: focusAlert.baselineWindow,
              current: focusAlert.currentWindow,
            },
          })}
        />
      </section>
    </div>
  );
};
