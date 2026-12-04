import { Fingerprint } from 'lucide-react';
import { formatDateTime } from '../../lib/format';
import { Card } from '../../shared/ui';
import { CONSTANT } from './constant';
import type { SnapshotProps } from './interface';

export const SourceIntegrity = ({
  data: { sha256, loadedAt },
}: SnapshotProps) => (
  <Card aria-labelledby="integrity-heading">
    <div className="widget-heading">
      <div className="widget-title">
        <Fingerprint size={18} aria-hidden="true" className="widget-icon" />
        <h2 id="integrity-heading">{CONSTANT.INTEGRITY_HEADING}</h2>
      </div>
    </div>
    <dl className="integrity-list">
      <div>
        <dt>{CONSTANT.CHECKSUM}</dt>
        <dd>
          <code className="checksum-value">{sha256}</code>
        </dd>
      </div>
      <div>
        <dt>{CONSTANT.LOADED_AT}</dt>
        <dd>
          <time dateTime={loadedAt.toISOString()}>
            {formatDateTime(loadedAt)}
          </time>
          <small>{CONSTANT.LOADED_NOTE}</small>
        </dd>
      </div>
    </dl>
  </Card>
);
