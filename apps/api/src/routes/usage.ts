import { API_ROUTE } from '../shared/constants/routes.ts';
import { Router } from 'express';
import { usageHandler } from '../controllers/usage.ts';
import { handleApiError } from '../middleware/api-errors.ts';
import type { UsageRepository } from '../repositories/interface.ts';
import { insights } from '../services/insights.ts';
import {
  aggregate,
  services,
  serviceTrends,
  trends,
} from '../services/usage.ts';
import type { QualityRecords, QualitySummary } from '@pulseops/contracts';

export const createUsageRouter = (repository: UsageRepository) => {
  const router = Router();
  const { duplicates, conflicts, ...summary } = repository.quality;
  const qualitySummary: QualitySummary = summary;
  const qualityRecords: QualityRecords = { duplicates, conflicts };
  router.get(
    API_ROUTE.SUMMARY,
    usageHandler(repository, ({ rows }) => aggregate(rows)),
  );
  router.get(
    API_ROUTE.TRENDS,
    usageHandler(repository, ({ rows }) => trends(rows)),
  );
  router.get(
    API_ROUTE.SERVICES,
    usageHandler(repository, ({ rows }, query) => services(rows, query)),
  );
  router.get(
    API_ROUTE.SERVICE_TRENDS,
    usageHandler(repository, ({ rows }) => serviceTrends(rows)),
  );
  router.get(
    API_ROUTE.INSIGHTS,
    usageHandler(repository, ({ rows, meta }) => insights(rows, meta)),
  );
  // Every page needs the snapshot summary; only the data source page needs audit rows.
  router.get(
    API_ROUTE.QUALITY,
    usageHandler(repository, () => qualitySummary),
  );
  router.get(
    API_ROUTE.QUALITY_RECORDS,
    usageHandler(repository, () => qualityRecords),
  );
  router.use((_request, response) => {
    response.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'API route not found.',
        details: [],
      },
    });
  });
  router.use(handleApiError);
  return router;
};
