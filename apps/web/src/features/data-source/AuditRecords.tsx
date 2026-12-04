import { useQuery } from '@tanstack/react-query';
import {
  formatExactUsd,
  formatMediumDate,
  formatMetric,
} from '../../lib/format';
import { qualityRecordsQuery } from '../../service/dataSourceService';
import { Badge, Card, EmptyState, ErrorState } from '../../shared/ui';
import { CONSTANT } from './constant';
import type { AuditTableProps } from './interface';

/** Raw source values: a negative cost or null P95 is shown as recorded. */
const AuditTable = ({ rows, caption }: AuditTableProps) => (
  <div className="table-scroll">
    <table className="audit-table">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">{CONSTANT.DATE}</th>
          <th scope="col">{CONSTANT.SOURCE_SERVICE}</th>
          <th scope="col">{CONSTANT.REGION}</th>
          <th scope="col">{CONSTANT.REQUESTS}</th>
          <th scope="col">{CONSTANT.ERRORS}</th>
          <th scope="col">{CONSTANT.P95}</th>
          <th scope="col">{CONSTANT.COST}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={`${row.sourceService}-${row.region}-${index}`}>
            <td>{formatMediumDate(row.date)}</td>
            <td>
              <code>{row.sourceService}</code>
            </td>
            <td>{row.region}</td>
            <td>{formatMetric('requests', row.requests)}</td>
            <td>{formatMetric('errors', row.errors)}</td>
            <td>
              {formatMetric('meanDailyP95Ms', row.p95Ms) ?? (
                <span className="muted">{CONSTANT.NULL_VALUE}</span>
              )}
            </td>
            <td className={row.costUsd < 0 ? 'audit-invalid' : undefined}>
              {formatExactUsd(row.costUsd)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const AuditRecords = () => {
  const { data, isPending, isError, error, refetch } =
    useQuery(qualityRecordsQuery);
  return (
    <Card aria-labelledby="records-heading">
      <div className="widget-heading">
        <div>
          <h2 id="records-heading">{CONSTANT.RECORDS_HEADING}</h2>
          <p className="widget-meta">{CONSTANT.RECORDS_DESCRIPTION}</p>
        </div>
      </div>
      {isPending && (
        <div className="list-skeleton" role="status">
          <span className="sr-only">{CONSTANT.LOADING_RECORDS}</span>
          {[0, 1, 2].map((index) => (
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
      {data && !data.conflicts.length && !data.duplicates.length && (
        <EmptyState message={CONSTANT.NO_RECORDS} />
      )}
      {data && (
        <div className="audit-groups">
          {data.conflicts.map(({ date, serviceId, records }) => (
            <section
              key={`${serviceId}-${date.toISOString()}`}
              className="audit-group audit-group--conflict"
            >
              <h3>
                {serviceId} · {formatMediumDate(date)}
                <Badge tone="critical">{CONSTANT.CONFLICT_GROUP}</Badge>
              </h3>
              <AuditTable rows={records} caption={CONSTANT.CONFLICTS} />
            </section>
          ))}
          {data.duplicates.length > 0 && (
            <section className="audit-group audit-group--duplicate">
              <h3>
                {CONSTANT.DUPLICATES}
                <Badge tone="warning">{CONSTANT.DUPLICATE_GROUP}</Badge>
              </h3>
              <AuditTable
                rows={data.duplicates}
                caption={CONSTANT.DUPLICATES}
              />
            </section>
          )}
        </div>
      )}
    </Card>
  );
};
