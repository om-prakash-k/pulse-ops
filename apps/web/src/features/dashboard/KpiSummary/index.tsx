import { useQuery } from '@tanstack/react-query';
import { Layers, TriangleAlert, Zap } from 'lucide-react';
import { formatCount } from '../../../lib/format';
import type { MetricKey } from '../../../models/usageModel';
import { summaryQuery, trendsQuery } from '../../../service/usageService';
import { METRIC } from '../../../shared/constants/metrics';
import { APP_ROUTE } from '../../../shared/constants/routes';
import { useRouteHref } from '../../../hooks/useHashLocation';
import { Card, ErrorState } from '../../../shared/ui';
import type { WidgetProps } from '../interface';
import { CONSTANT } from './constant';
import { KpiCard } from './KpiCard';
import { KpiSkeleton } from './KpiSkeleton';

export const KpiSummary = ({ filters }: WidgetProps) => {
  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    useQuery(summaryQuery(filters));
  /** Shares the trend chart's cached query, so sparklines cost no extra request. */
  const { data: trends } = useQuery(trendsQuery(filters));
  const dataSourceHref = useRouteHref(APP_ROUTE.DATA_SOURCE);
  const series = (metric: MetricKey) =>
    trends?.data.map((day) => day[metric]) ?? [];

  if (isPending)
    return (
      <div role="status">
        <span className="sr-only">{CONSTANT.LOADING}</span>
        <KpiSkeleton />
      </div>
    );
  if (isError && !data)
    return (
      <Card>
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      </Card>
    );

  const {
    data: {
      requests,
      errors,
      errorRate,
      meanDailyP95Ms,
      recordCount,
      p95Count,
    },
    meta: { excludedRecordCount },
  } = data;
  return (
    <section
      aria-labelledby="kpi-heading"
      aria-busy={isPlaceholderData}
      className={isPlaceholderData ? 'is-updating' : undefined}
    >
      <h2 id="kpi-heading" className="sr-only">
        {CONSTANT.HEADING}
      </h2>
      <div className="kpi-grid">
        <KpiCard
          metric="requests"
          label={CONSTANT.TOTAL_REQUESTS}
          value={requests}
          detail={`${formatCount(errors)} ${CONSTANT.ERRORS} · ${formatCount(recordCount)} ${CONSTANT.TRUSTED_ROWS}`}
          icon={Layers}
          tone="requests"
          trend={series('requests')}
        />
        <KpiCard
          metric="errorRate"
          label={METRIC.errorRate.label}
          value={errorRate}
          detail={`${formatCount(errors)} ${CONSTANT.ERRORS_OF} ${formatCount(requests)} ${CONSTANT.REQUESTS}`}
          icon={TriangleAlert}
          tone="error-rate"
          trend={series('errorRate')}
        />
        <KpiCard
          metric="meanDailyP95Ms"
          label={METRIC.meanDailyP95Ms.label}
          value={meanDailyP95Ms}
          detail={`${CONSTANT.P95_COVERAGE} ${formatCount(p95Count)} ${CONSTANT.OF} ${formatCount(recordCount)} ${CONSTANT.ROWS}`}
          icon={Zap}
          tone="latency"
          trend={series('meanDailyP95Ms')}
          partial={p95Count < recordCount}
        />
      </div>
      {excludedRecordCount > 0 && (
        <p className="selection-note">
          {formatCount(excludedRecordCount)} {CONSTANT.EXCLUDED_SUFFIX}{' '}
          <a href={dataSourceHref}>{CONSTANT.REVIEW_SOURCE}</a>
        </p>
      )}
    </section>
  );
};
