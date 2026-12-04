import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { ChartSkeleton, EChart } from '..';
import { formatShortDate } from '../../../lib/format';
import { trendsQuery } from '../../../service/usageService';
import { METRIC } from '../../../shared/constants/metrics';
import { EmptyState, ErrorState, InfoHint } from '../../../shared/ui';
import {
  CONSTANT,
  TREND_METRICS,
  TREND_TAB_LABEL,
  type TrendMetric,
} from './constant';
import type { TrendChartProps } from './interface';
import { buildTrendOption, describeTrend } from './options';

const CHART_HEIGHT = 280;

export const TrendChart = ({
  filters,
  headingLevel: Heading = 'h2',
  headingId,
  initialMetric = 'requests',
  windows,
}: TrendChartProps) => {
  const [metric, setMetric] = useState<TrendMetric>(initialMetric);
  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    useQuery(trendsQuery(filters));
  const days = data?.data;
  const option = useMemo(
    () => (days?.length ? buildTrendOption(days, metric, windows) : null),
    [days, metric, windows],
  );
  const first = days?.[0];
  const last = days?.at(-1);

  return (
    <div
      className={`widget ${isPlaceholderData ? 'is-updating' : ''}`}
      aria-busy={isPending || isPlaceholderData}
    >
      <div className="widget-heading">
        <div className="widget-title">
          <Heading id={headingId}>{CONSTANT.HEADING}</Heading>
          <InfoHint
            label={METRIC[metric].label}
            description={METRIC[metric].definition}
          />
        </div>
        {first && last && (
          <p className="widget-meta">
            {CONSTANT.DAILY}
            {CONSTANT.META_SEPARATOR}
            {formatShortDate(first.date)}
            {CONSTANT.RANGE_SEPARATOR}
            {formatShortDate(last.date)}
          </p>
        )}
      </div>
      <div
        className="segmented"
        role="group"
        aria-label={CONSTANT.METRIC_GROUP}
      >
        {TREND_METRICS.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={metric === key}
            onClick={() => setMetric(key)}
          >
            {TREND_TAB_LABEL[key]}
          </button>
        ))}
      </div>
      {isPending && (
        <ChartSkeleton height={CHART_HEIGHT} label={CONSTANT.LOADING} />
      )}
      {isError && !data && (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      )}
      {days && !option && <EmptyState message={CONSTANT.EMPTY} />}
      {days && option && (
        <EChart
          option={option}
          label={describeTrend(days, metric)}
          height={CHART_HEIGHT}
        />
      )}
      {windows && days && option && (
        <p className="widget-footnote">{CONSTANT.WINDOWS_NOTE}</p>
      )}
    </div>
  );
};
