/** Canvas charts cannot read CSS variables, so resolve design tokens at render time. */
export const readToken = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/**
 * Converts a `#rrggbb` token to `rgba(r, g, b, a)`. Uses the legacy comma syntax
 * because zrender cannot parse `rgb(r g b / a)`; an unparsable colour makes every
 * hover animation frame throw and freezes the chart's pointer.
 */
export const withAlpha = (hex: string, alpha: number) => {
  const value = Number.parseInt(hex.replace('#', ''), 16);
  if (Number.isNaN(value)) return hex;
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
};

/** Vertical fill that fades the series colour into the panel. */
export const fadeGradient = (color: string, from: number, to = 0) => ({
  type: 'linear' as const,
  x: 0,
  y: 0,
  x2: 0,
  y2: 1,
  colorStops: [
    { offset: 0, color: withAlpha(color, from) },
    { offset: 1, color: withAlpha(color, to) },
  ],
});

export const chartTheme = () => {
  const text = readToken('--text-secondary');
  const grid = readToken('--chart-grid');
  return {
    textStyle: { color: text, fontFamily: readToken('--font-interface') },
    axisLabel: { color: text, fontSize: 11 },
    axisLine: { lineStyle: { color: grid } },
    // Solid lines only: dashed strokes break zrender's update animations.
    splitLine: { lineStyle: { color: grid } },
    tooltip: {
      backgroundColor: withAlpha(readToken('--surface-elevated'), 0.96),
      borderColor: withAlpha(readToken('--brand-cyan'), 0.35),
      padding: [8, 12],
      extraCssText:
        'border-radius:10px;box-shadow:0 12px 32px rgb(0 0 0 / 40%);backdrop-filter:blur(8px);',
      textStyle: { color: readToken('--text-primary'), fontSize: 12 },
      confine: true,
    },
  };
};
