import type { ChartSkeletonProps } from './interface';

/** Chart placeholder: a faint grid with a heartbeat trace that sweeps while data loads. */
export const ChartSkeleton = ({ height, label }: ChartSkeletonProps) => (
  <div
    className="chart-skeleton"
    style={{ height }}
    {...(label ? { role: 'status' } : { 'aria-hidden': true })}
  >
    {label && <span className="sr-only">{label}</span>}
    <svg
      className="chart-skeleton-trace"
      viewBox="0 0 600 120"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        pathLength={1}
        d="M0 60H150L166 60L178 38L192 86L206 44L218 60H372L388 60L400 30L414 92L428 40L440 60H600"
      />
    </svg>
  </div>
);
