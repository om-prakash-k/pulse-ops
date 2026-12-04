import { formatMetric } from '../../lib/format';
import { formatChange, formatWindow } from '../../lib/insights';
import { CONSTANT, REASON_TEXT } from './constant';
import type { InsightEvidenceProps } from './interface';

/** Current vs baseline vs change, with the windows and thresholds behind them. */
export const InsightEvidence = ({ insight }: InsightEvidenceProps) => {
  const {
    metric,
    current,
    baseline,
    change,
    status,
    currentWindow,
    baselineWindow,
    threshold,
    reason,
  } = insight;
  const value = (measured: number | null) =>
    formatMetric(metric, measured) ?? CONSTANT.NOT_ENOUGH;
  return (
    <div className="insight-evidence">
      <dl className="insight-figures">
        <div>
          <dt>{CONSTANT.CURRENT}</dt>
          <dd>{value(current)}</dd>
          <small>{formatWindow(currentWindow)}</small>
        </div>
        <span className="insight-vs" aria-hidden="true">
          {CONSTANT.VS}
        </span>
        <div>
          <dt>{CONSTANT.BASELINE}</dt>
          <dd>{value(baseline)}</dd>
          <small>{formatWindow(baselineWindow)}</small>
        </div>
        <div className={`insight-change insight-change--${status}`}>
          <dt>{CONSTANT.CHANGE}</dt>
          <dd>
            {change === null
              ? CONSTANT.NOT_ENOUGH
              : formatChange(metric, change)}
          </dd>
        </div>
      </dl>
      <p className="insight-rule">
        {reason
          ? REASON_TEXT[reason]
          : `${CONSTANT.RULE_WARNING} ${formatChange(metric, threshold.warning)}, ${CONSTANT.RULE_CRITICAL} ${formatChange(metric, threshold.critical)}.`}
      </p>
    </div>
  );
};
