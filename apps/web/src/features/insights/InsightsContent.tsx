import { useQuery } from '@tanstack/react-query';
import { CircleCheck, CircleDashed } from 'lucide-react';
import { REASON_TEXT } from '../../components/insights/constant';
import { InsightCard } from '../../components/insights/InsightCard';
import { PageSkeleton } from '../../components/layout/PageSkeleton';
import { isAlert, statusByService } from '../../lib/insights';
import { insightsQuery, servicesQuery } from '../../service/usageService';
import { Card, ErrorState } from '../../shared/ui';
import { CONSTANT } from './constant';
import { InsightRules } from './InsightRules';
import type { InsightsContentProps } from './interface';
import { InsightsSummary } from './InsightsSummary';
import { InsufficientList } from './InsufficientList';

export const InsightsContent = ({ filters }: InsightsContentProps) => {
  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    useQuery(insightsQuery(filters));
  // Same key as the services page and dashboard comparison: a cache hit.
  const { data: services } = useQuery(
    servicesQuery(filters, { sortBy: 'requests', sortOrder: 'desc' }),
  );

  if (isPending) return <PageSkeleton heading={false} filters={false} />;
  if (isError && !data)
    return (
      <Card>
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      </Card>
    );

  const insights = data.data;
  const alerts = insights.filter(isAlert);
  const insufficient = insights.filter((insight) => !isAlert(insight));
  // With no alerts, any unjudged check means "unknown", not "all clear".
  const [unjudged] = insufficient;
  const serviceIds = services?.data.map(({ serviceId }) => serviceId) ?? [];
  const stableCount = [
    ...statusByService(insights, serviceIds).values(),
  ].filter((status) => status === 'stable').length;

  return (
    <div
      className={`page-stack ${isPlaceholderData ? 'is-updating' : ''}`}
      aria-busy={isPlaceholderData}
    >
      <InsightsSummary
        insights={insights}
        serviceCount={serviceIds.length}
        stableCount={stableCount}
      />
      <div className="insights-layout">
        <section aria-labelledby="alerts-heading" className="insight-list">
          <h2 id="alerts-heading" className="sr-only">
            {CONSTANT.ALERTS_HEADING}
          </h2>
          {alerts.length ? (
            alerts.map((insight) => (
              <InsightCard
                key={`${insight.serviceId}-${insight.metric}`}
                insight={insight}
                filters={filters}
              />
            ))
          ) : unjudged ? (
            // Nothing could be compared: say so instead of implying all is well.
            <div className="panel no-alerts no-alerts--unknown">
              <CircleDashed size={28} aria-hidden="true" />
              <div>
                <h3>{CONSTANT.UNKNOWN_TITLE}</h3>
                <p>
                  {unjudged.reason
                    ? REASON_TEXT[unjudged.reason]
                    : CONSTANT.UNKNOWN_BODY}
                </p>
              </div>
            </div>
          ) : (
            <div className="panel no-alerts">
              <CircleCheck size={28} aria-hidden="true" />
              <div>
                <h3>{CONSTANT.NO_ALERTS_TITLE}</h3>
                <p>{CONSTANT.NO_ALERTS_BODY}</p>
              </div>
            </div>
          )}
          <InsufficientList insights={insufficient} />
        </section>
        <InsightRules insights={insights} />
      </div>
    </div>
  );
};
