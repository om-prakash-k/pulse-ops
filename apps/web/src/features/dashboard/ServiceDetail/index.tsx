import { Sheet } from '../../../shared/ui';
import { CONSTANT } from './constant';
import type { ServiceDetailProps } from './interface';
import { ServiceDetailBody } from './ServiceDetailBody';

/** Opens as a side panel on wider screens and full screen on mobile. */
export const ServiceDetail = ({
  serviceId,
  filters,
  trigger,
}: ServiceDetailProps) => (
  <Sheet title={serviceId} description={CONSTANT.DESCRIPTION} trigger={trigger}>
    <ServiceDetailBody serviceId={serviceId} filters={filters} />
  </Sheet>
);
