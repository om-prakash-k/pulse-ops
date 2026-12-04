import { ArrowRight } from 'lucide-react';
import { Button } from '../../shared/ui';
import { ServiceDetail } from '../services/ServiceDetail';
import { ServiceMonogram } from '../services/ServiceMonogram';
import { CONSTANT } from './constant';
import { insightHeadline } from './headline';
import { InsightEvidence } from './InsightEvidence';
import type { InsightCardProps } from './interface';
import { StatusBadge } from './StatusBadge';

/** One insight with its evidence, linking to the service detail. */
export const InsightCard = ({
  insight,
  filters,
  headingLevel: Heading = 'h3',
}: InsightCardProps) => {
  const { serviceId, status, metric } = insight;
  return (
    <article className={`insight-card insight-card--${status}`}>
      <div className="insight-card-service">
        <ServiceMonogram serviceId={serviceId} size="lg" />
        <div>
          <Heading>{serviceId}</Heading>
          <StatusBadge status={status} />
        </div>
      </div>
      <div className="insight-card-body">
        <p className="insight-headline">{insightHeadline(insight)}</p>
        <InsightEvidence insight={insight} />
      </div>
      <ServiceDetail
        serviceId={serviceId}
        filters={filters}
        focusMetric={metric}
        trigger={
          <Button
            className={`insight-card-action ${status === 'critical' ? 'button--primary' : ''}`}
            aria-label={`${CONSTANT.VIEW_SERVICE} ${serviceId}`}
          >
            {CONSTANT.VIEW_SERVICE}
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        }
      />
    </article>
  );
};
