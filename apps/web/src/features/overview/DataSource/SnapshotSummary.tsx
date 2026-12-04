import { Badge, EmptyState } from '../../../shared/ui';
import { CONSTANT } from './constant';
import type { SnapshotProps } from './interface';
import { SnapshotDetails } from './SnapshotDetails';
const numbers = new Intl.NumberFormat('en');
const dates = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

export const SnapshotSummary = ({ data }: SnapshotProps) => {
  const { from, to, rawRecordCount, excludedRecordCount } = data;
  if (!from || !to) return <EmptyState message={CONSTANT.EMPTY} />;
  return (
    <>
      <dl className="snapshot-grid">
        <div>
          <dt>{CONSTANT.COVERAGE}</dt>
          <dd>
            <time dateTime={from.toISOString().slice(0, 10)}>
              {dates.format(from)}
            </time>{' '}
            <span aria-hidden="true">{CONSTANT.DATE_SEPARATOR}</span>
            <span className="sr-only">
              {CONSTANT.DATE_SEPARATOR_LABEL}
            </span>{' '}
            <time dateTime={to.toISOString().slice(0, 10)}>
              {dates.format(to)}
            </time>
          </dd>
        </div>
        <div>
          <dt>{CONSTANT.SOURCE_ROWS}</dt>
          <dd>{numbers.format(rawRecordCount)}</dd>
        </div>
        <div>
          <dt>{CONSTANT.EXCLUDED_ROWS}</dt>
          <dd>{numbers.format(excludedRecordCount)}</dd>
        </div>
      </dl>
      <div className="panel-footer">
        <Badge>{CONSTANT.HISTORICAL_SNAPSHOT}</Badge>
        <SnapshotDetails data={data} />
      </div>
    </>
  );
};
