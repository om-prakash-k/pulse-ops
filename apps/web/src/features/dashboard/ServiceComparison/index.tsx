import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useRouteHref } from '../../../hooks/useHashLocation';
import { APP_ROUTE } from '../../../shared/constants/routes';
import { ChartSkeleton, EChart } from '../../../components/charts';
import { servicesQuery } from '../../../service/usageService';
import { METRIC, METRIC_COPY } from '../../../shared/constants/metrics';
import { EmptyState, ErrorState, InfoHint, Select } from '../../../shared/ui';
import type { WidgetProps } from '../interface';
import {
  COMPARISON_METRICS,
  CONSTANT,
  type ComparisonMetric,
} from './constant';
import {
  BAR_ROW_HEIGHT,
  buildComparisonOption,
  describeComparison,
} from './options';

const isComparisonMetric = (value: string) =>
  COMPARISON_METRICS.find((metric) => metric === value);

export const ServiceComparison = ({ filters }: WidgetProps) => {
  const [metric, setMetric] = useState<ComparisonMetric>('requests');
  const servicesHref = useRouteHref(APP_ROUTE.SERVICES);
  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    useQuery(servicesQuery(filters, { sortBy: metric, sortOrder: 'desc' }));

  const chart = useMemo(() => {
    if (!data) return null;
    const measured = data.data.filter((service) => service[metric] !== null);
    const missing = data.data
      .filter((service) => service[metric] === null)
      .map(({ serviceId }) => serviceId);
    if (!measured.length)
      return { missing, option: null, label: '', height: 0 };
    return {
      missing,
      option: buildComparisonOption(measured, metric),
      label: describeComparison(measured, missing, metric),
      height: measured.length * BAR_ROW_HEIGHT + 16,
    };
  }, [data, metric]);

  return (
    <div
      className={`widget ${isPlaceholderData ? 'is-updating' : ''}`}
      aria-busy={isPending || isPlaceholderData}
    >
      <div className="widget-heading">
        <div className="widget-title">
          <h2 id="comparison-heading">{CONSTANT.HEADING}</h2>
          <InfoHint
            label={METRIC[metric].label}
            description={METRIC[metric].definition}
          />
        </div>
        <label className="inline-field">
          <span className="sr-only">{CONSTANT.METRIC}</span>
          <Select
            value={metric}
            onChange={({ target: { value } }) => {
              const next = isComparisonMetric(value);
              if (next) setMetric(next);
            }}
          >
            {COMPARISON_METRICS.map((key) => (
              <option key={key} value={key}>
                {METRIC[key].label}
              </option>
            ))}
          </Select>
        </label>
      </div>
      {isPending && <ChartSkeleton height={240} label={CONSTANT.LOADING} />}
      {isError && !data && (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      )}
      {chart && !chart.option && !chart.missing.length && (
        <EmptyState message={CONSTANT.EMPTY} />
      )}
      {chart?.option && (
        <EChart
          option={chart.option}
          label={chart.label}
          height={chart.height}
        />
      )}
      {chart && chart.missing.length > 0 && (
        <p className="widget-footnote">
          {METRIC_COPY.NO_DATA}: {chart.missing.join(', ')}
        </p>
      )}
      <a className="widget-link" href={servicesHref}>
        {CONSTANT.VIEW_ALL}
        <ArrowRight size={16} aria-hidden="true" />
      </a>
    </div>
  );
};
