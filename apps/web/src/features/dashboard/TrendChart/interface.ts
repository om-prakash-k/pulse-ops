import type { WidgetProps } from '../interface';

export interface TrendChartProps extends WidgetProps {
  /** Heading level, so the chart can nest inside the service detail panel. */
  headingLevel?: 'h2' | 'h3';
  headingId: string;
}
