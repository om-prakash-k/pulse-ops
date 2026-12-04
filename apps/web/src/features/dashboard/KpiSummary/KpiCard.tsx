import { Sparkline } from '../../../components/charts';
import { formatMetric } from '../../../lib/format';
import { METRIC, METRIC_COPY } from '../../../shared/constants/metrics';
import { Badge, InfoHint } from '../../../shared/ui';
import { CONSTANT } from './constant';
import type { KpiCardProps } from './interface';

export const KpiCard = ({
  metric,
  label,
  value,
  detail,
  icon: Icon,
  tone,
  trend,
  partial = false,
}: KpiCardProps) => {
  const formatted = formatMetric(metric, value);
  return (
    <article className={`kpi-card kpi-card--${tone}`}>
      <span className="kpi-icon" aria-hidden="true">
        <Icon size={30} strokeWidth={1.75} />
      </span>
      <div className="kpi-body">
        <div className="kpi-label">
          <h3>{label}</h3>
          <InfoHint
            label={`${CONSTANT.ABOUT} ${label}`}
            description={METRIC[metric].definition}
          />
        </div>
        <p className={formatted ? 'kpi-value' : 'kpi-value kpi-value--missing'}>
          {formatted ?? METRIC_COPY.NOT_ENOUGH_DATA}
        </p>
        <p className="kpi-detail">{detail}</p>
        {partial && <Badge tone="warning">{CONSTANT.PARTIAL}</Badge>}
      </div>
      <div className="kpi-sparkline">
        <Sparkline values={trend} color={`var(${METRIC[metric].colorToken})`} />
      </div>
    </article>
  );
};
