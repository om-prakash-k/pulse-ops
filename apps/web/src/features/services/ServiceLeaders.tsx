import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Layers, TriangleAlert, Zap } from 'lucide-react';
import { formatMetric } from '../../lib/format';
import type { ServiceUsageModel } from '../../models/usageModel';
import { servicesQuery } from '../../service/usageService';
import { METRIC, METRIC_COPY } from '../../shared/constants/metrics';
import { ErrorState } from '../../shared/ui';
import { CONSTANT } from './constant';
import type { ServicesWidgetProps } from './interface';
import { ServiceDetail } from '../../components/services/ServiceDetail';
import { ServiceMonogram } from '../../components/services/ServiceMonogram';

const LEADERS = [
  {
    metric: 'requests',
    label: CONSTANT.BUSIEST,
    icon: Layers,
    tone: 'requests',
  },
  {
    metric: 'errorRate',
    label: CONSTANT.HIGHEST_ERROR_RATE,
    icon: TriangleAlert,
    tone: 'error-rate',
  },
  {
    metric: 'meanDailyP95Ms',
    label: CONSTANT.SLOWEST,
    icon: Zap,
    tone: 'latency',
  },
] as const;

/** Picks the service with the highest measured value; missing values never win. */
const leaderBy = (
  services: ServiceUsageModel[],
  metric: (typeof LEADERS)[number]['metric'],
) =>
  services.reduce<ServiceUsageModel | null>((best, service) => {
    const value = service[metric];
    if (value === null) return best;
    const bestValue = best?.[metric] ?? null;
    return bestValue === null || value > bestValue ? service : best;
  }, null);

export const ServiceLeaders = ({ filters }: ServicesWidgetProps) => {
  const { data, isPending, isError, error, refetch } = useQuery(
    servicesQuery(filters, { sortBy: 'requests', sortOrder: 'desc' }),
  );

  if (isPending)
    return (
      <div className="kpi-grid" role="status">
        <span className="sr-only">{CONSTANT.LOADING_LEADERS}</span>
        {LEADERS.map(({ tone }) => (
          <div
            key={tone}
            className="skeleton skeleton--card"
            aria-hidden="true"
          />
        ))}
      </div>
    );
  if (isError && !data)
    return (
      <ErrorState message={error.message} onRetry={() => void refetch()} />
    );
  if (!data.data.length) return null;

  return (
    <section aria-label={CONSTANT.LEADERS}>
      <ul className="kpi-grid">
        {LEADERS.map(({ metric, label, icon: Icon, tone }) => {
          const leader = leaderBy(data.data, metric);
          return (
            <li key={metric}>
              <div className={`leader-card kpi-card kpi-card--${tone}`}>
                <span className="leader-eyebrow">
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </span>
                {leader ? (
                  <>
                    <span className="leader-service">
                      <ServiceMonogram serviceId={leader.serviceId} size="sm" />
                      {leader.serviceId}
                    </span>
                    <span className="kpi-value">
                      {formatMetric(metric, leader[metric])}
                    </span>
                    <span className="kpi-detail">{METRIC[metric].label}</span>
                    <ServiceDetail
                      serviceId={leader.serviceId}
                      filters={filters}
                      trigger={
                        <button
                          type="button"
                          className="leader-action"
                          aria-label={`${CONSTANT.DETAILS_FOR} ${leader.serviceId}`}
                        >
                          <ArrowUpRight size={18} aria-hidden="true" />
                        </button>
                      }
                    />
                  </>
                ) : (
                  <span className="kpi-value kpi-value--missing">
                    {METRIC_COPY.NOT_ENOUGH_DATA}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
