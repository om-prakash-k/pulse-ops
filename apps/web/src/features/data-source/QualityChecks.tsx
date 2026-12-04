import { CircleDollarSign, Copy, GitCompareArrows, Timer } from 'lucide-react';
import { formatCount } from '../../lib/format';
import { Badge, Card } from '../../shared/ui';
import { CONSTANT } from './constant';
import type { QualityCheck, SnapshotProps } from './interface';

export const QualityChecks = ({
  data: {
    exactDuplicateCount,
    conflictGroupCount,
    missingP95Count,
    invalidCostCount,
  },
}: SnapshotProps) => {
  const checks: QualityCheck[] = [
    {
      key: 'duplicates',
      label: CONSTANT.DUPLICATES,
      rule: CONSTANT.DUPLICATES_RULE,
      count: exactDuplicateCount,
      icon: Copy,
    },
    {
      key: 'conflicts',
      label: CONSTANT.CONFLICTS,
      rule: CONSTANT.CONFLICTS_RULE,
      count: conflictGroupCount,
      icon: GitCompareArrows,
    },
    {
      key: 'p95',
      label: CONSTANT.MISSING_P95,
      rule: CONSTANT.MISSING_P95_RULE,
      count: missingP95Count,
      icon: Timer,
    },
    {
      key: 'cost',
      label: CONSTANT.INVALID_COSTS,
      rule: CONSTANT.INVALID_COSTS_RULE,
      count: invalidCostCount,
      icon: CircleDollarSign,
    },
  ];
  return (
    <Card aria-labelledby="checks-heading">
      <div className="widget-heading">
        <div>
          <h2 id="checks-heading">{CONSTANT.CHECKS_HEADING}</h2>
          <p className="widget-meta">{CONSTANT.CHECKS_DESCRIPTION}</p>
        </div>
      </div>
      <ul className="quality-checks">
        {checks.map(({ key, label, rule, count, icon: Icon }) => (
          <li
            key={key}
            className={`quality-check ${count ? 'quality-check--found' : ''}`}
          >
            <span className="quality-check-icon" aria-hidden="true">
              <Icon size={18} />
            </span>
            <div className="quality-check-body">
              <h3>{label}</h3>
              <p>{rule}</p>
            </div>
            <div className="quality-check-count">
              <strong>{formatCount(count)}</strong>
              <Badge tone={count ? 'warning' : 'healthy'}>
                {count ? CONSTANT.FOUND : CONSTANT.CLEAN}
              </Badge>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
};
