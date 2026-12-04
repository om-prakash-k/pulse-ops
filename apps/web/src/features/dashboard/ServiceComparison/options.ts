import type { ChartOption } from '../../../components/charts/interface';
import {
  chartTheme,
  readToken,
  withAlpha,
} from '../../../components/charts/theme';
import { formatMetric } from '../../../lib/format';
import type { ServiceUsageModel } from '../../../models/usageModel';
import { METRIC } from '../../../shared/constants/metrics';
import { CONSTANT, type ComparisonMetric } from './constant';

export const BAR_ROW_HEIGHT = 36;
/** Four explicit corners: zrender cannot animate between a number and an array radius. */
const BAR_RADIUS = [8, 8, 8, 8];

export const buildComparisonOption = (
  services: ServiceUsageModel[],
  metric: ComparisonMetric,
): ChartOption => {
  const theme = chartTheme();
  const { label, colorToken } = METRIC[metric];
  const color = readToken(colorToken);
  return {
    color: [color],
    textStyle: theme.textStyle,
    grid: { left: 4, right: 56, top: 4, bottom: 4, containLabel: true },
    tooltip: {
      ...theme.tooltip,
      trigger: 'item',
      formatter: (params) => {
        const [point] = Array.isArray(params) ? params : [params];
        const service = point && services[point.dataIndex];
        return service
          ? `${service.serviceId}<br/>${label}: <strong>${formatMetric(metric, service[metric])}</strong>`
          : '';
      },
    },
    xAxis: {
      type: 'value',
      min: 0,
      axisLabel: { show: false },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: services.map(({ serviceId }) => serviceId),
      axisLabel: { ...theme.axisLabel, fontSize: 12 },
      axisLine: theme.axisLine,
      axisTick: { show: false },
    },
    series: [
      {
        type: 'bar',
        name: label,
        data: services.map((service) => service[metric]),
        barMaxWidth: 16,
        showBackground: true,
        backgroundStyle: {
          color: withAlpha(readToken('--text-secondary'), 0.06),
          borderRadius: BAR_RADIUS,
        },
        itemStyle: {
          borderRadius: BAR_RADIUS,
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: withAlpha(color, 0.35) },
              { offset: 1, color },
            ],
          },
          shadowColor: withAlpha(color, 0.45),
          shadowBlur: 10,
        },
        emphasis: { itemStyle: { shadowBlur: 16 } },
        label: {
          show: true,
          position: 'right',
          color: theme.axisLabel.color,
          fontSize: 11,
          formatter: ({ value }) =>
            typeof value === 'number'
              ? (formatMetric(metric, value, true) ?? '')
              : '',
        },
      },
    ],
  };
};

export const describeComparison = (
  services: ServiceUsageModel[],
  missing: string[],
  metric: ComparisonMetric,
) => {
  const ranked = services
    .map(
      ({ serviceId, [metric]: value }) =>
        `${serviceId} ${formatMetric(metric, value)}`,
    )
    .join(', ');
  const gaps = missing.length
    ? ` ${CONSTANT.NO_DATA_FOR} ${missing.join(', ')}.`
    : '';
  return `${METRIC[metric].label} ${CONSTANT.BY_SERVICE} ${ranked}.${gaps}`;
};
