import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { statusByService } from '../../../lib/insights';
import type { ServiceStatus } from '../../../models/insightModel';
import {
  insightsQuery,
  serviceTrendsQuery,
  servicesQuery,
} from '../../../service/usageService';
import { EmptyState, ErrorState } from '../../../shared/ui';
import type { ServiceTableSectionProps } from '../interface';
import { CONSTANT } from './constant';
import type { ServiceScale } from './interface';
import { ServiceCards } from './ServiceCards';
import { ServiceTable } from './ServiceTable';

const maxOf = (values: (number | null)[]) =>
  Math.max(0, ...values.filter((value): value is number => value !== null));

export const ServiceTableSection = ({
  filters,
  sort,
}: ServiceTableSectionProps) => {
  const wide = useMediaQuery('(min-width: 768px)');
  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    useQuery(servicesQuery(filters, sort));
  // Sparklines and statuses are secondary: the table renders without waiting for them.
  const { data: trends } = useQuery(serviceTrendsQuery(filters));
  const { data: insights } = useQuery(insightsQuery(filters));
  const services = data?.data;
  const statuses = useMemo(
    () =>
      insights && services
        ? statusByService(
            insights.data,
            services.map(({ serviceId }) => serviceId),
          )
        : new Map<string, ServiceStatus>(),
    [insights, services],
  );

  const series = useMemo(
    () =>
      new Map<string, (number | null)[]>(
        trends?.data.map(
          ({ serviceId, days }) =>
            [serviceId, days.map(({ requests }) => requests)] as const,
        ),
      ),
    [trends],
  );
  const scale = useMemo<ServiceScale>(
    () => ({
      requests: maxOf(services?.map(({ requests }) => requests) ?? []),
      errorRate: maxOf(services?.map(({ errorRate }) => errorRate) ?? []),
    }),
    [services],
  );
  const List = wide ? ServiceTable : ServiceCards;

  return (
    <div
      className={`widget ${isPlaceholderData ? 'is-updating' : ''}`}
      aria-busy={isPending || isPlaceholderData}
    >
      <div className="widget-heading">
        <div className="widget-title">
          <h2 id="services-heading">{CONSTANT.HEADING}</h2>
        </div>
        {services && (
          <p className="widget-meta" aria-live="polite">
            {services.length}{' '}
            {services.length === 1
              ? CONSTANT.SERVICE_SINGULAR
              : CONSTANT.SERVICES}
          </p>
        )}
      </div>
      {isPending && (
        <div className="list-skeleton" role="status">
          <span className="sr-only">{CONSTANT.LOADING}</span>
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="skeleton skeleton--row"
              aria-hidden="true"
            />
          ))}
        </div>
      )}
      {isError && !data && (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      )}
      {services && !services.length && <EmptyState message={CONSTANT.EMPTY} />}
      {services && services.length > 0 && (
        <>
          <List
            services={services}
            filters={filters}
            sort={sort}
            series={series}
            statuses={statuses}
            scale={scale}
          />
          <p className="widget-footnote">{CONSTANT.FOOTNOTE}</p>
        </>
      )}
    </div>
  );
};
