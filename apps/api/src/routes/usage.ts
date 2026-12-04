import { Router } from 'express';
import { usageHandler } from '../controllers/usage.ts';
import { handleApiError } from '../middleware/api-errors.ts';
import type { UsageRepository } from '../repositories/usage.ts';
import { insights } from '../services/insights.ts';
import { aggregate, services, trends } from '../services/usage.ts';

export function createUsageRouter(repository: UsageRepository) {
  const router = Router();
  router.get(
    '/summary',
    usageHandler(repository, ({ rows }) => aggregate(rows)),
  );
  router.get(
    '/usage/trends',
    usageHandler(repository, ({ rows }) => trends(rows)),
  );
  router.get(
    '/services',
    usageHandler(repository, ({ rows }, query) => services(rows, query)),
  );
  router.get(
    '/insights',
    usageHandler(repository, ({ rows, meta }) => insights(rows, meta)),
  );
  router.get(
    '/quality',
    usageHandler(repository, () => repository.quality),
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
}
