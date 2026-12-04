import { BookOpen } from 'lucide-react';
import { formatChange, formatWindow } from '../../lib/insights';
import { METRIC_TITLE } from '../../components/insights/constant';
import { Card } from '../../shared/ui';
import { CONSTANT } from './constant';
import type { InsightListProps } from './interface';

/** States the rules in plain language, with thresholds taken from the API response. */
export const InsightRules = ({ insights }: InsightListProps) => {
  const [first] = insights;
  const thresholds = (['errorRate', 'meanDailyP95Ms'] as const).flatMap(
    (metric) => {
      const sample = insights.find((insight) => insight.metric === metric);
      return sample ? [{ metric, threshold: sample.threshold }] : [];
    },
  );
  return (
    <Card aria-labelledby="rules-heading" className="insight-rules">
      <div className="widget-title">
        <BookOpen size={18} aria-hidden="true" className="widget-icon" />
        <h2 id="rules-heading">{CONSTANT.RULES_HEADING}</h2>
      </div>
      <ul>
        <li>
          {CONSTANT.RULES_WINDOW}
          {first && (
            <>
              {' '}
              (<strong>{formatWindow(first.currentWindow)}</strong>)
            </>
          )}{' '}
          {CONSTANT.RULES_WINDOW_WITH}
          {first && (
            <>
              {' '}
              (<strong>{formatWindow(first.baselineWindow)}</strong>)
            </>
          )}
          .
        </li>
        <li>{CONSTANT.RULES_ERROR_RATE}</li>
        <li>{CONSTANT.RULES_LATENCY}</li>
        <li>{CONSTANT.RULES_SEVERITY}</li>
      </ul>
      {thresholds.length > 0 && (
        <dl className="insight-thresholds">
          {thresholds.map(({ metric, threshold }) => (
            <div key={metric}>
              <dt>{METRIC_TITLE[metric]}</dt>
              <dd>
                <span className="status-badge status-badge--warning">
                  {formatChange(metric, threshold.warning)}
                </span>
                <span className="status-badge status-badge--critical">
                  {formatChange(metric, threshold.critical)}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      )}
      <p className="widget-footnote">{CONSTANT.RULES_SOURCE}</p>
    </Card>
  );
};
