import { useQuery } from '@tanstack/react-query';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { servicesQuery } from '../../../service/usageService';
import { EmptyState, ErrorState } from '../../../shared/ui';
import type { ServiceOverviewProps } from '../interface';
import { CONSTANT } from './constant';
import { ServiceCards } from './ServiceCards';
import { ServiceTable } from './ServiceTable';

export const ServiceOverview = ({ filters, sort }: ServiceOverviewProps) => {
  const wide = useMediaQuery('(min-width: 768px)');
  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    useQuery(servicesQuery(filters, sort));
  const services = data?.data;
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
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="skeleton" aria-hidden="true" />
          ))}
        </div>
      )}
      {isError && !data && (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      )}
      {services && !services.length && <EmptyState message={CONSTANT.EMPTY} />}
      {services && services.length > 0 && (
        <>
          <List services={services} filters={filters} sort={sort} />
          <p className="widget-footnote">{CONSTANT.FOOTNOTE}</p>
        </>
      )}
    </div>
  );
};
