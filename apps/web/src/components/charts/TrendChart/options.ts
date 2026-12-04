import type { ChartOption } from '../../../components/charts/interface';
import {
  chartTheme,
  fadeGradient,
  readToken,
  withAlpha,
} from '../../../components/charts/theme';
import {
  formatCount,
  formatMediumDate,
  formatMetric,
  formatShortDate,
} from '../../../lib/format';
import type { DateWindowModel } from '../../../models/insightModel';
import type { DailyUsageModel } from '../../../models/usageModel';
import { METRIC, METRIC_COPY } from '../../../shared/constants/metrics';
import { CONSTANT, type TrendMetric } from './constant';
import type { ComparedWindows } from './interface';

/** Shades the baseline and current windows an insight compared. */
const windowMarkArea = (
  windows: ComparedWindows,
  categories: string[],
  textColor: string,
) => {
  const bands: [
    { name: string; xAxis: string; itemStyle: { color: string } },
    { xAxis: string },
  ][] = [];
  const addBand = (
    name: string,
    { from, to }: DateWindowModel,
    fill: string,
  ) => {
    const start = formatShortDate(from);
    const end = formatShortDate(to);
    // Skip a window that falls outside the plotted days.
    if (categories.includes(start) && categories.includes(end))
      bands.push([
        { name, xAxis: start, itemStyle: { color: fill } },
        { xAxis: end },
      ]);
  };
  addBand(
    CONSTANT.BASELINE_BAND,
    windows.baseline,
    withAlpha(readToken('--text-secondary'), 0.1),
  );
  addBand(
    CONSTANT.CURRENT_BAND,
    windows.current,
    withAlpha(readToken('--warning'), 0.14),
  );
  return bands.length
    ? {
        silent: true,
        label: {
          color: textColor,
          fontSize: 10,
          position: 'insideTop' as const,
        },
        data: bands,
      }
    : undefined;
};

export const buildTrendOption = (
  days: DailyUsageModel[],
  metric: TrendMetric,
  windows?: ComparedWindows,
): ChartOption => {
  const theme = chartTheme();
  const { label, colorToken } = METRIC[metric];
  const color = readToken(colorToken);
  const categories = days.map(({ date }) => formatShortDate(date));
  const markArea = windows
    ? windowMarkArea(windows, categories, theme.axisLabel.color)
    : undefined;
  return {
    color: [color],
    textStyle: theme.textStyle,
    grid: { left: 4, right: 12, top: 12, bottom: 4, containLabel: true },
    tooltip: {
      ...theme.tooltip,
      trigger: 'axis',
      // Solid and unanimated: zrender cannot interpolate a dashed pointer between
      // positions, and an instant pointer tracks the cursor more closely.
      axisPointer: {
        type: 'line',
        animation: false,
        lineStyle: { color: withAlpha(color, 0.55), width: 1 },
      },
      formatter: (params) => {
        const [point] = Array.isArray(params) ? params : [params];
        const day = point && days[point.dataIndex];
        if (!day) return '';
        const value = formatMetric(metric, day[metric]) ?? METRIC_COPY.NO_DATA;
        const coverage =
          metric === 'meanDailyP95Ms'
            ? `<br/>${CONSTANT.P95_COVERAGE}: ${formatCount(day.p95Count)}/${formatCount(day.recordCount)} ${CONSTANT.ROWS}`
            : '';
        return `${formatMediumDate(day.date)}<br/>${label}: <strong>${value}</strong>${coverage}`;
      },
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: categories,
      axisLabel: { ...theme.axisLabel, hideOverlap: true },
      axisLine: theme.axisLine,
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      min: 0,
      axisLabel: {
        ...theme.axisLabel,
        formatter: (value: number) => formatMetric(metric, value, true) ?? '',
      },
      splitLine: theme.splitLine,
    },
    series: [
      {
        type: 'line',
        name: label,
        data: days.map((day) => day[metric]),
        connectNulls: false,
        showSymbol: days.length <= 14,
        symbolSize: 6,
        itemStyle: {
          color,
          borderColor: readToken('--surface'),
          borderWidth: 2,
        },
        emphasis: { scale: 1.6 },
        lineStyle: {
          width: 2.5,
          color,
          shadowColor: withAlpha(color, 0.6),
          shadowBlur: 12,
        },
        areaStyle: { color: fadeGradient(color, 0.32) },
        ...(markArea && { markArea }),
      },
    ],
  };
};

/** Text alternative naming the range and its extremes. */
export const describeTrend = (days: DailyUsageModel[], metric: TrendMetric) => {
  const { label } = METRIC[metric];
  const first = days[0];
  const last = days.at(-1);
  if (!first || !last) return CONSTANT.EMPTY;
  const heading = `${label} ${CONSTANT.BY_DAY}, ${formatMediumDate(first.date)} ${CONSTANT.TO} ${formatMediumDate(last.date)}.`;
  const measured = days.filter((day) => day[metric] !== null);
  const pick = (better: (a: number, b: number) => boolean) =>
    measured.reduce((best, day) =>
      better(day[metric] ?? 0, best[metric] ?? 0) ? day : best,
    );
  if (!measured.length) return `${heading} ${CONSTANT.NO_VALUES}`;
  const high = pick((a, b) => a > b);
  const low = pick((a, b) => a < b);
  return `${heading} ${CONSTANT.HIGHEST} ${formatMetric(metric, high[metric])} ${CONSTANT.ON} ${formatShortDate(high.date)}; ${CONSTANT.LOWEST} ${formatMetric(metric, low[metric])} ${CONSTANT.ON} ${formatShortDate(low.date)}.`;
};
