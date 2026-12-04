import { Sheet } from '../../../shared/ui';
import { ServiceMonogram } from '../ServiceMonogram';
import { CONSTANT } from './constant';
import type { ServiceDetailProps } from './interface';
import { ServiceDetailBody } from './ServiceDetailBody';

/** Opens as a side panel on wider screens and full screen on mobile. */
export const ServiceDetail = ({
  serviceId,
  filters,
  trigger,
  focusMetric,
}: ServiceDetailProps) => (
  <Sheet
    title={serviceId}
    description={CONSTANT.DESCRIPTION}
    trigger={trigger}
    icon={<ServiceMonogram serviceId={serviceId} size="lg" />}
  >
    <ServiceDetailBody
      serviceId={serviceId}
      filters={filters}
      {...(focusMetric && { focusMetric })}
    />
  </Sheet>
);
