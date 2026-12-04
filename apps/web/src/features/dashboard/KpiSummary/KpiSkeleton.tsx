const TONES = ['requests', 'error-rate', 'latency'] as const;

export const KpiSkeleton = () => (
  <div className="kpi-grid" aria-hidden="true">
    {TONES.map((tone) => (
      <div key={tone} className={`kpi-card kpi-card--${tone}`}>
        <div className="skeleton skeleton--icon" />
        <div className="kpi-body">
          <div className="skeleton skeleton--short" />
          <div className="skeleton skeleton--tall" />
          <div className="skeleton skeleton--line" />
        </div>
      </div>
    ))}
  </div>
);
