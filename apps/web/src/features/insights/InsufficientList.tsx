import { ChevronDown } from 'lucide-react';
import { METRIC_TITLE, REASON_TEXT } from '../../components/insights/constant';
import { ServiceMonogram } from '../../components/services/ServiceMonogram';
import { CONSTANT } from './constant';
import type { InsightListProps } from './interface';

/** Metrics that could not be judged, collapsed by default because they need no action. */
export const InsufficientList = ({ insights }: InsightListProps) => {
  if (!insights.length) return null;
  return (
    <details className="panel insufficient-list">
      <summary>
        <span>
          {CONSTANT.INSUFFICIENT_HEADING}
          <span className="count-badge count-badge--muted">
            {insights.length}
          </span>
        </span>
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <div className="table-scroll">
        <table className="audit-table">
          <thead>
            <tr>
              <th scope="col">{CONSTANT.SERVICE}</th>
              <th scope="col">{CONSTANT.METRIC}</th>
              <th scope="col">{CONSTANT.REASON}</th>
            </tr>
          </thead>
          <tbody>
            {insights.map(({ serviceId, metric, reason }) => (
              <tr key={`${serviceId}-${metric}`}>
                <td>
                  <span className="leader-service">
                    <ServiceMonogram serviceId={serviceId} size="sm" />
                    {serviceId}
                  </span>
                </td>
                <td>{METRIC_TITLE[metric]}</td>
                <td className="insufficient-reason">
                  {reason ? REASON_TEXT[reason] : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
};
