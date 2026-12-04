import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CircleCheck, CircleDashed, Siren } from 'lucide-react';
import { REASON_TEXT } from '../../../components/insights/constant';
import { InsightCard } from '../../../components/insights/InsightCard';
import { useRouteHref } from '../../../hooks/useHashLocation';
import { isAlert } from '../../../lib/insights';
import { insightsQuery } from '../../../service/usageService';
import { APP_ROUTE } from '../../../shared/constants/routes';
import { ErrorState } from '../../../shared/ui';
import type { WidgetProps } from '../interface';
import { CONSTANT } from './constant';

/** The single most urgent insight, answering "what needs attention?" first. */
export const Attention = ({ filters }: WidgetProps) => {
  const insightsHref = useRouteHref(APP_ROUTE.INSIGHTS);
  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    useQuery(insightsQuery(filters));

  if (isPending)
    return (
      <div className="skeleton skeleton--attention" role="status">
        <span className="sr-only">{CONSTANT.LOADING}</span>
      </div>
    );
  if (isError && !data)
    return (
      <section className="panel">
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      </section>
    );

  const alerts = data.data.filter(isAlert);
  const [top, ...rest] = alerts;
  const unknown = data.data.find((insight) => insight.reason);
  const viewAll = (
    <a className="widget-link" href={insightsHref}>
      {rest.length
        ? `+${rest.length} ${rest.length === 1 ? CONSTANT.MORE_ALERT : CONSTANT.MORE_ALERTS_SUFFIX} · ${CONSTANT.VIEW_ALL}`
        : CONSTANT.VIEW_ALL}
      <ArrowRight size={16} aria-hidden="true" />
    </a>
  );

  if (top)
    return (
      <section
        aria-labelledby="attention-heading"
        className={`attention attention--${top.status} ${isPlaceholderData ? 'is-updating' : ''}`}
      >
        <div className="attention-heading">
          <span className="attention-icon" aria-hidden="true">
            <Siren size={18} />
          </span>
          <h2 id="attention-heading">{CONSTANT.HEADING}</h2>
          {viewAll}
        </div>
        <InsightCard insight={top} filters={filters} />
      </section>
    );

  // No alert: either everything was checked and is stable, or it could not be checked.
  const Icon = unknown ? CircleDashed : CircleCheck;
  return (
    <section
      aria-labelledby="attention-heading"
      className={`attention attention--${unknown ? 'insufficient_data' : 'stable'} ${isPlaceholderData ? 'is-updating' : ''}`}
    >
      <div className="attention-quiet">
        <span className="attention-icon" aria-hidden="true">
          <Icon size={20} />
        </span>
        <div>
          <h2 id="attention-heading">
            {unknown ? CONSTANT.UNKNOWN_HEADING : CONSTANT.CLEAR_HEADING}
          </h2>
          <p>
            {unknown?.reason
              ? REASON_TEXT[unknown.reason]
              : CONSTANT.CLEAR_BODY}
          </p>
        </div>
        {viewAll}
      </div>
    </section>
  );
};
