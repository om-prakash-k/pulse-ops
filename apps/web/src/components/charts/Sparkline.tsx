import { useId } from 'react';
import type { SparklineProps } from './interface';

const WIDTH = 120;
const HEIGHT = 40;
const PAD = 3;

/**
 * Decorative trend line; missing values break the line instead of reading as zero.
 * Pass `max` when sparklines sit side by side, so they share a 0-based scale and
 * a small wobble is not drawn as large as a real spike.
 */
export const Sparkline = ({
  values,
  color,
  max: sharedMax,
}: SparklineProps) => {
  const id = useId();
  const measured = values.filter((value): value is number => value !== null);
  if (measured.length < 2) return null;
  const max = sharedMax ?? Math.max(...measured);
  const min = sharedMax === undefined ? Math.min(...measured) : 0;
  const span = max - min || 1;
  const step = (WIDTH - PAD * 2) / Math.max(values.length - 1, 1);
  const point = (value: number, index: number) =>
    `${(PAD + index * step).toFixed(1)},${(HEIGHT - PAD - ((value - min) / span) * (HEIGHT - PAD * 2)).toFixed(1)}`;

  const segments: string[][] = [[]];
  values.forEach((value, index) => {
    if (value === null) segments.push([]);
    else segments.at(-1)?.push(point(value, index));
  });
  const lines = segments.filter((segment) => segment.length > 1);

  return (
    <svg
      className="sparkline"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{ color }}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.35" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      {lines.map((segment) => {
        const first = segment[0]?.split(',')[0];
        const last = segment.at(-1)?.split(',')[0];
        return (
          <g key={segment[0]}>
            <polygon
              points={`${first},${HEIGHT} ${segment.join(' ')} ${last},${HEIGHT}`}
              fill={`url(#${CSS.escape(id)})`}
            />
            <polyline points={segment.join(' ')} className="sparkline-line" />
          </g>
        );
      })}
    </svg>
  );
};
