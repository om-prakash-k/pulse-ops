import { Button, Sheet } from '../../../shared/ui';
import { ChevronRight } from 'lucide-react';
import { CONSTANT } from './constant';
import type { SnapshotProps } from './interface';
export const SnapshotDetails = ({
  data: {
    dateCount,
    exactDuplicateCount,
    conflictGroupCount,
    missingP95Count,
    invalidCostCount,
    sha256,
  },
}: SnapshotProps) => (
  <Sheet
    title={CONSTANT.DETAILS_TITLE}
    description={CONSTANT.DETAILS_DESCRIPTION}
    trigger={
      <Button>
        {CONSTANT.VIEW_DETAILS} <ChevronRight size={16} aria-hidden="true" />
      </Button>
    }
  >
    <dl className="audit-list">
      <div>
        <dt>{CONSTANT.DAYS_COVERED}</dt>
        <dd>{dateCount}</dd>
      </div>
      <div>
        <dt>{CONSTANT.EXACT_DUPLICATES}</dt>
        <dd>{exactDuplicateCount}</dd>
      </div>
      <div>
        <dt>{CONSTANT.CONFLICTING_GROUPS}</dt>
        <dd>{conflictGroupCount}</dd>
      </div>
      <div>
        <dt>{CONSTANT.MISSING_P95}</dt>
        <dd>{missingP95Count}</dd>
      </div>
      <div>
        <dt>{CONSTANT.INVALID_COSTS}</dt>
        <dd>{invalidCostCount}</dd>
      </div>
    </dl>
    <p className="checksum">
      <strong>{CONSTANT.SOURCE_CHECKSUM}</strong>
      <code>{sha256}</code>
    </p>
  </Sheet>
);
