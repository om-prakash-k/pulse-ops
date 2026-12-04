import { useQuery } from '@tanstack/react-query';
import { Activity, Gauge, Layers } from 'lucide-react';
import { formatCount } from '../../../lib/format';
import { summaryQuery } from '../../../service/usageService';
import { METRIC } from '../../../shared/constants/metrics';
import { APP_SECTION } from '../../../shared/constants/routes';
import { Card, ErrorState } from '../../../shared/ui';
import type { WidgetProps } from '../interface';
import { CONSTANT } from './constant';
import { KpiCard } from './KpiCard';

export const KpiSummary = ({ filters }: WidgetProps) => {
  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    useQuery(summaryQuery(filters));

  if (isPending)
    return (
      <div className="kpi-grid" role="status">
        <span className="sr-only">{CONSTANT.LOADING}</span>
        {[0, 1, 2].map((index) => (
          <div key={index} className="kpi-card" aria-hidden="true">
            <div className="kpi-body">
              <div className="skeleton skeleton--short" />
              <div className="skeleton skeleton--tall" />
            </div>
          </div>
        ))}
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
        />
        <KpiCard
          metric="errorRate"
          label={METRIC.errorRate.label}
          value={errorRate}
          detail={`${formatCount(errors)} ${CONSTANT.ERRORS_OF} ${formatCount(requests)} ${CONSTANT.REQUESTS}`}
          icon={Activity}
          tone="error-rate"
        />
        <KpiCard
          metric="meanDailyP95Ms"
          label={METRIC.meanDailyP95Ms.label}
          value={meanDailyP95Ms}
          detail={`${CONSTANT.P95_COVERAGE} ${formatCount(p95Count)} ${CONSTANT.OF} ${formatCount(recordCount)} ${CONSTANT.ROWS}`}
          icon={Gauge}
          tone="latency"
          partial={p95Count < recordCount}
        />
      </div>
      {excludedRecordCount > 0 && (
        <p className="selection-note">
          {formatCount(excludedRecordCount)} {CONSTANT.EXCLUDED_SUFFIX}{' '}
          <a href={`#${APP_SECTION.DATA_SOURCE}`}>{CONSTANT.REVIEW_SOURCE}</a>
        </p>
      )}
    </section>
  );
};
