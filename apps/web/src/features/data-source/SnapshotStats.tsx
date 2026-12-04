import {
  CalendarRange,
  CalendarDays,
  FileStack,
  ShieldCheck,
  ShieldX,
} from 'lucide-react';
import { formatCount, formatMediumDate } from '../../lib/format';
import { Badge, EmptyState } from '../../shared/ui';
import { CONSTANT } from './constant';
import type { SnapshotProps } from './interface';

export const SnapshotStats = ({
  data: { from, to, dateCount, rawRecordCount, excludedRecordCount },
}: SnapshotProps) => {
  if (!from || !to) return <EmptyState message={CONSTANT.EMPTY} />;
  const stats = [
    {
      key: 'days',
      label: CONSTANT.DAYS_COVERED,
      value: formatCount(dateCount),
      icon: CalendarDays,
    },
    {
      key: 'source',
      label: CONSTANT.SOURCE_ROWS,
      value: formatCount(rawRecordCount),
      icon: FileStack,
    },
    {
      key: 'trusted',
      label: CONSTANT.TRUSTED_ROWS,
      value: formatCount(rawRecordCount - excludedRecordCount),
      icon: ShieldCheck,
    },
    {
      key: 'excluded',
      label: CONSTANT.EXCLUDED_ROWS,
      value: formatCount(excludedRecordCount),
      icon: ShieldX,
    },
  ];
  return (
    <section className="source-snapshot" aria-labelledby="snapshot-heading">
      <div className="source-coverage">
        <span className="source-coverage-icon" aria-hidden="true">
          <CalendarRange size={22} />
        </span>
        <div>
          <h2 id="snapshot-heading">{CONSTANT.COVERAGE}</h2>
          <p className="source-coverage-range">
            <time dateTime={from.toISOString().slice(0, 10)}>
              {formatMediumDate(from)}
            </time>
            {CONSTANT.RANGE_SEPARATOR}
            <time dateTime={to.toISOString().slice(0, 10)}>
              {formatMediumDate(to)}
            </time>
          </p>
        </div>
        <Badge>{CONSTANT.HISTORICAL}</Badge>
      </div>
      <dl className="source-stats">
        {stats.map(({ key, label, value, icon: Icon }) => (
          <div key={key} className={`source-stat source-stat--${key}`}>
            <dt>
              <Icon size={16} aria-hidden="true" />
              {label}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
