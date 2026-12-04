import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CircleCheck, TriangleAlert } from 'lucide-react';
import { useRouteHref } from '../../../hooks/useHashLocation';
import { formatCount } from '../../../lib/format';
import { snapshotQuery } from '../../../service/dataSourceService';
import { APP_ROUTE } from '../../../shared/constants/routes';
import { ErrorState } from '../../../shared/ui';
import { CONSTANT } from './constant';

/**
 * Compact source-wide quality counts. Separate counts, not a single score,
 * because no transparent quality formula is defined.
 */
export const DataQuality = () => {
  const href = useRouteHref(APP_ROUTE.DATA_SOURCE);
  const { data, isPending, isError, error, refetch } = useQuery(snapshotQuery);

  if (isPending)
    return (
      <div className="list-skeleton" role="status">
        <span className="sr-only">{CONSTANT.LOADING}</span>
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="skeleton" aria-hidden="true" />
        ))}
      </div>
    );
  if (isError && !data)
    return (
      <ErrorState message={error.message} onRetry={() => void refetch()} />
    );

  const checks = [
    { label: CONSTANT.DUPLICATES, count: data.exactDuplicateCount },
    { label: CONSTANT.CONFLICTS, count: data.conflictGroupCount },
    { label: CONSTANT.MISSING_P95, count: data.missingP95Count },
    { label: CONSTANT.INVALID_COSTS, count: data.invalidCostCount },
  ];
  return (
    <div className="widget">
      <div className="widget-heading">
        <h2 id="quality-heading">{CONSTANT.HEADING}</h2>
        <p className="widget-meta">{CONSTANT.SCOPE}</p>
      </div>
      <ul className="quality-mini">
        {checks.map(({ label, count }) => {
          const Icon = count ? TriangleAlert : CircleCheck;
          return (
            <li
              key={label}
              className={count ? 'quality-mini--found' : 'quality-mini--clean'}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
              <strong>{formatCount(count)}</strong>
            </li>
          );
        })}
      </ul>
      <p className="quality-mini-summary">
        <strong>
          {formatCount(data.excludedRecordCount)} {CONSTANT.OF}{' '}
          {formatCount(data.rawRecordCount)}
        </strong>{' '}
        {CONSTANT.EXCLUDED}
      </p>
      <a className="widget-link" href={href}>
        {CONSTANT.REVIEW}
        <ArrowRight size={16} aria-hidden="true" />
      </a>
    </div>
  );
};
