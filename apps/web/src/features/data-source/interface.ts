import type { LucideIcon } from 'lucide-react';
import type { AuditRowModel, SnapshotModel } from '../../models/snapshotModel';

export interface SnapshotProps {
  data: SnapshotModel;
}

export interface QualityCheck {
  key: string;
  label: string;
  rule: string;
  count: number;
  icon: LucideIcon;
}

export interface AuditTableProps {
  rows: AuditRowModel[];
  caption: string;
}
