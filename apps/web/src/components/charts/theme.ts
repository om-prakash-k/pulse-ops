/** Canvas charts cannot read CSS variables, so resolve design tokens at render time. */
export const readToken = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export const chartTheme = () => {
  const text = readToken('--text-secondary');
  const grid = readToken('--chart-grid');
  return {
    textStyle: { color: text, fontFamily: readToken('--font-interface') },
    axisLabel: { color: text, fontSize: 11 },
    axisLine: { lineStyle: { color: grid } },
    splitLine: { lineStyle: { color: grid } },
    tooltip: {
      backgroundColor: readToken('--surface-elevated'),
      borderColor: readToken('--border'),
      textStyle: { color: readToken('--text-primary'), fontSize: 12 },
      confine: true,
    },
  };
};
