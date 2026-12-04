import { CircleDashed, OctagonAlert, TriangleAlert } from 'lucide-react';
import { formatCount } from '../../lib/format';
import { CONSTANT } from './constant';
import type { InsightsSummaryProps } from './interface';

const CARDS = [
  {
    status: 'critical',
    label: CONSTANT.CRITICAL,
    icon: OctagonAlert,
    unit: CONSTANT.ACTIVE,
  },
  {
    status: 'warning',
    label: CONSTANT.WARNING,
    icon: TriangleAlert,
    unit: CONSTANT.ACTIVE,
  },
  {
    status: 'insufficient_data',
    label: CONSTANT.NOT_ENOUGH,
    icon: CircleDashed,
    unit: CONSTANT.CHECKS,
  },
] as const;

export const InsightsSummary = ({
  insights,
  serviceCount,
  stableCount,
}: InsightsSummaryProps) => (
  <section aria-label={CONSTANT.SUMMARY} className="insight-summary">
    <ul className="kpi-grid">
      {CARDS.map(({ status, label, icon: Icon, unit }) => {
        const count = insights.filter(
          (insight) => insight.status === status,
        ).length;
        return (
          <li
            key={status}
            className={`severity-card severity-card--${status} ${count ? '' : 'severity-card--zero'}`}
          >
            <span className="severity-card-icon" aria-hidden="true">
              <Icon size={24} />
            </span>
            <div>
              <h2>{label}</h2>
              <p>
                <strong>{formatCount(count)}</strong> {unit}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
    <p className="selection-note">
      {formatCount(stableCount)} {CONSTANT.OF} {formatCount(serviceCount)}{' '}
      {CONSTANT.STABLE_COUNT}
    </p>
  </section>
);
