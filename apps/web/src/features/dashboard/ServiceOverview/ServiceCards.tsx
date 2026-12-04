import { ChevronRight } from 'lucide-react';
import { formatMetric } from '../../../lib/format';
import type { MetricKey } from '../../../models/usageModel';
import { METRIC, METRIC_COPY } from '../../../shared/constants/metrics';
import { Button } from '../../../shared/ui';
import { ServiceDetail } from '../ServiceDetail';
import { CONSTANT } from './constant';
import type { ServiceListProps } from './interface';

const CARD_METRICS: MetricKey[] = [
  'requests',
  'errorRate',
  'meanDailyP95Ms',
  'costUsd',
];

/** Mobile layout: one summary card per service instead of a wide table. */
export const ServiceCards = ({ services, filters }: ServiceListProps) => (
  <ul className="service-cards">
    {services.map((service) => (
      <li key={service.serviceId} className="service-card">
        <h3>{service.serviceId}</h3>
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
