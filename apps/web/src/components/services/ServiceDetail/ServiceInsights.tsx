import { insightHeadline } from '../../insights/headline';
import { STATUS_DESCRIPTION } from '../../insights/constant';
import { InsightEvidence } from '../../insights/InsightEvidence';
import { StatusBadge } from '../../insights/StatusBadge';
import { statusByService } from '../../../lib/insights';
import { CONSTANT } from './constant';
import type { ServiceInsightsProps } from './interface';

/** The service's insight status and the evidence behind each alert. */
export const ServiceInsights = ({
  serviceId,
  insights,
}: ServiceInsightsProps) => {
  const status =
    statusByService(insights, [serviceId]).get(serviceId) ?? 'stable';
  return (
    <section
      className={`detail-health detail-health--${status}`}
      aria-labelledby={`health-${serviceId}`}
    >
      <div className="detail-health-heading">
        <h3 id={`health-${serviceId}`}>{CONSTANT.HEALTH}</h3>
        <StatusBadge status={status} />
      </div>
      {insights.length ? (
        insights.map((insight) => (
          <article
            key={insight.metric}
            className={`insight-item insight-item--${insight.status}`}
          >
            <h4>{insightHeadline(insight)}</h4>
            <InsightEvidence insight={insight} />
          </article>
        ))
      ) : (
        <p className="widget-meta">{STATUS_DESCRIPTION.stable}</p>
      )}
    </section>
  );
};
