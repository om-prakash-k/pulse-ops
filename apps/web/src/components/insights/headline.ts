import { formatChange } from '../../lib/insights';
import type { InsightModel } from '../../models/insightModel';
import { CONSTANT, METRIC_TITLE } from './constant';

/** One-line summary, e.g. "Error rate rose by +1.66 pts". */
export const insightHeadline = ({ metric, change }: InsightModel) =>
  change === null
    ? `${METRIC_TITLE[metric]} ${CONSTANT.NOT_EVALUATED}`
    : `${METRIC_TITLE[metric]} ${CONSTANT.ROSE_BY} ${formatChange(metric, change)}`;
