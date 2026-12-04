import { useQuery } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import { useMemo } from 'react';
import { Sparkline } from '../../../components/charts';
import { STATUS_DESCRIPTION } from '../../../components/insights/constant';
import { StatusBadge } from '../../../components/insights/StatusBadge';
import { ServiceDetail } from '../../../components/services/ServiceDetail';
import { ServiceMonogram } from '../../../components/services/ServiceMonogram';
import { formatMetric } from '../../../lib/format';
import { STATUS_PRIORITY, statusByService } from '../../../lib/insights';
import {
  insightsQuery,
  servicesQuery,
  serviceTrendsQuery,
} from '../../../service/usageService';
import { METRIC, METRIC_COPY } from '../../../shared/constants/metrics';
import { EmptyState, ErrorState, InfoHint } from '../../../shared/ui';
import type { WidgetProps } from '../interface';
import { CONSTANT } from './constant';

/** Every service in view with its status, most urgent first. */
export const ServiceHealth = ({ filters }: WidgetProps) => {
  // All three share cache keys with other panels and pages.
  const services = useQuery(
    servicesQuery(filters, { sortBy: 'requests', sortOrder: 'desc' }),
  );
  const insights = useQuery(insightsQuery(filters));
  const trends = useQuery(serviceTrendsQuery(filters));

  const rows = useMemo(() => {
    if (!services.data || !insights.data) return null;
    const statuses = statusByService(
      insights.data.data,
      services.data.data.map(({ serviceId }) => serviceId),
    );
    return services.data.data
      .map((service) => ({
        service,
        status: statuses.get(service.serviceId) ?? 'stable',
        series:
          trends.data?.data
            .find(({ serviceId }) => serviceId === service.serviceId)
            ?.days.map(({ errorRate }) => errorRate) ?? [],
      }))
      .sort((a, b) => STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status]);
  }, [services.data, insights.data, trends.data]);

  /** One scale for every row, so services are compared like for like. */
  const sparkMax = useMemo(
    () =>
      Math.max(
        0,
        ...(rows ?? []).flatMap(({ series }) =>
          series.filter((value): value is number => value !== null),
        ),
      ),
    [rows],
  );
  const error = services.error ?? insights.error;
  const updating = services.isPlaceholderData || insights.isPlaceholderData;

  return (
    <div
      className={`widget ${updating ? 'is-updating' : ''}`}
      aria-busy={!rows || updating}
    >
      <div className="widget-heading">
        <div className="widget-title">
          <h2 id="health-heading">{CONSTANT.HEADING}</h2>
          <InfoHint
            label={CONSTANT.HEADING}
            description={STATUS_DESCRIPTION.stable}
          />
        </div>
        <p className="widget-meta">{CONSTANT.SPARKLINE}</p>
      </div>
      {!rows && !error && (
        <div className="list-skeleton" role="status">
          <span className="sr-only">{CONSTANT.LOADING}</span>
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className="skeleton skeleton--row"
              aria-hidden="true"
            />
          ))}
        </div>
      )}
      {error && !rows && (
        <ErrorState
          message={error.message}
          onRetry={() => {
            void services.refetch();
            void insights.refetch();
          }}
        />
      )}
      {rows && !rows.length && <EmptyState message={CONSTANT.EMPTY} />}
      {rows && rows.length > 0 && (
        <ul className="health-list">
          {rows.map(({ service, status, series }) => (
            <li key={service.serviceId}>
              <ServiceDetail
                serviceId={service.serviceId}
                filters={filters}
                trigger={
                  <button
                    type="button"
                    className={`health-row health-row--${status}`}
                    aria-label={`${CONSTANT.DETAILS_FOR} ${service.serviceId}`}
                  >
                    <ServiceMonogram serviceId={service.serviceId} size="sm" />
                    <span className="health-name">{service.serviceId}</span>
                    <span className="health-sparkline">
                      <Sparkline
                        values={series}
                        color="var(--chart-error-rate)"
                        max={sparkMax}
                      />
                    </span>
                    <span className="health-value">
                      {formatMetric('errorRate', service.errorRate) ??
                        METRIC_COPY.NO_DATA}
                      <span className="sr-only"> {METRIC.errorRate.label}</span>
                    </span>
                    <StatusBadge status={status} />
                    <ChevronRight
                      className="health-arrow"
                      size={16}
                      aria-hidden="true"
                    />
                  </button>
                }
              />
            </li>
          ))}
        </ul>
      )}
      <p className="widget-footnote">{CONSTANT.FOOTNOTE}</p>
    </div>
  );
};
