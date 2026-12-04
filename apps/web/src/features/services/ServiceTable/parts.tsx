import { formatCount } from '../../../lib/format';
import { ServiceMonogram } from '../ServiceMonogram';
import { CONSTANT } from './constant';
import type { MeterProps, ServiceNameProps } from './interface';

/** Decorative bar; the exact value is always printed beside it. */
export const Meter = ({ value, max, tone }: MeterProps) => (
  <span className={`meter meter--${tone}`} aria-hidden="true">
    <span
      style={{
        width: `${value === null || max <= 0 ? 0 : Math.max((value / max) * 100, 2)}%`,
      }}
    />
  </span>
);

export const ServiceName = ({
  service: { serviceId, recordCount },
}: ServiceNameProps) => (
  <>
    <ServiceMonogram serviceId={serviceId} />
    <span className="service-name">
      {serviceId}
      <small>
        {formatCount(recordCount)} {CONSTANT.ROWS}
      </small>
    </span>
  </>
);
