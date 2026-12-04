import type { ReactNode } from 'react';
import type { WidgetProps } from '../interface';

export interface ServiceDetailBodyProps extends WidgetProps {
  serviceId: string;
}

export interface ServiceDetailProps extends ServiceDetailBodyProps {
  trigger: ReactNode;
}
