import type { ChartOption } from '../../../components/charts/interface';
import { chartTheme, readToken } from '../../../components/charts/theme';
import { formatMetric } from '../../../lib/format';
import type { ServiceUsageModel } from '../../../models/usageModel';
import { METRIC } from '../../../shared/constants/metrics';
import { CONSTANT, type ComparisonMetric } from './constant';

export const BAR_ROW_HEIGHT = 36;

export const buildComparisonOption = (
  services: ServiceUsageModel[],
  metric: ComparisonMetric,
): ChartOption => {
  const theme = chartTheme();
  const { label, colorToken } = METRIC[metric];
  return {
    color: [readToken(colorToken)],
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
      splitLine: theme.splitLine,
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
        barMaxWidth: 18,
        itemStyle: { borderRadius: [0, 4, 4, 0] },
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
