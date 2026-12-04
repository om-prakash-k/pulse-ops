import {
  CircleCheck,
  CircleDashed,
  OctagonAlert,
  TriangleAlert,
} from 'lucide-react';
import type { ServiceStatus } from '../../models/insightModel';
import { STATUS_DESCRIPTION, STATUS_LABEL } from './constant';
import type { StatusBadgeProps } from './interface';

const STATUS_ICON = {
  critical: OctagonAlert,
  warning: TriangleAlert,
  insufficient_data: CircleDashed,
  stable: CircleCheck,
} as const satisfies Record<ServiceStatus, unknown>;

/** Status shown with an icon and text, never colour alone. */
export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const Icon = STATUS_ICON[status];
  return (
    <span
      className={`status-badge status-badge--${status}`}
      title={STATUS_DESCRIPTION[status]}
    >
      <Icon size={13} aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
};
