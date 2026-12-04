import { ChevronRight } from 'lucide-react';
import { Sparkline } from '../../../components/charts';
import { formatMetric } from '../../../lib/format';
import type { MetricKey } from '../../../models/usageModel';
import { METRIC, METRIC_COPY } from '../../../shared/constants/metrics';
import { Button } from '../../../shared/ui';
import { ServiceDetail } from '../../../components/services/ServiceDetail';
import { CONSTANT } from './constant';
import type { ServiceListProps } from './interface';
import { Meter, ServiceName, ServiceStatusCell } from './parts';

const CARD_METRICS: MetricKey[] = [
  'errorRate',
  'meanDailyP95Ms',
  'errors',
  'costUsd',
];

/** Mobile layout: one summary card per service instead of a wide table. */
export const ServiceCards = ({
  services,
  filters,
  series,
  statuses,
  scale,
}: ServiceListProps) => (
  <ul className="service-cards">
    {services.map((service) => (
      <li key={service.serviceId} className="service-card">
        <div className="service-card-header">
          <ServiceName service={service} />
          <ServiceStatusCell status={statuses.get(service.serviceId)} />
        </div>
        <div className="service-card-traffic">
          <div>
            <span className="service-card-label">{METRIC.requests.label}</span>
            <strong>{formatMetric('requests', service.requests)}</strong>
            <Meter
              value={service.requests}
              max={scale.requests}
              tone="requests"
            />
          </div>
          <span className="table-sparkline">
            <Sparkline
              values={series.get(service.serviceId) ?? []}
              color="var(--chart-requests)"
            />
          </span>
        </div>
        <dl>
          {CARD_METRICS.map((metric) => (
            <div key={metric}>
              <dt>{METRIC[metric].label}</dt>
              <dd>
                {formatMetric(metric, service[metric]) ?? (
                  <span className="muted">{METRIC_COPY.NO_DATA}</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <ServiceDetail
          serviceId={service.serviceId}
          filters={filters}
          trigger={
            <Button
              className="service-card-action"
              aria-label={`${CONSTANT.DETAILS_FOR} ${service.serviceId}`}
            >
              {CONSTANT.VIEW_DETAILS}
              <ChevronRight size={16} aria-hidden="true" />
            </Button>
          }
        />
      </li>
    ))}
  </ul>
);
