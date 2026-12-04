import type { BarSeriesOption, LineSeriesOption } from 'echarts/charts';
import type {
  GridComponentOption,
  TooltipComponentOption,
} from 'echarts/components';
import type { ComposeOption } from 'echarts/core';

export type ChartOption = ComposeOption<
  | LineSeriesOption
  | BarSeriesOption
  | GridComponentOption
  | TooltipComponentOption
>;

export interface EChartProps {
  option: ChartOption;
  /** Text alternative summarising what the chart shows. */
  label: string;
  height: number;
}

export interface ChartSkeletonProps {
  height: number;
  /** Announced to assistive technology; omit when a parent already announces loading. */
  label?: string;
}

export interface SparklineProps {
  values: (number | null)[];
  /** Any CSS colour, typically a `var(--chart-*)` token. */
  color: string;
}
