import { API_ROUTE } from './shared/constants/routes.ts';
import express from 'express';
import type { Logger } from 'pino';
import { httpLogger } from './logging/http.ts';
import { logger as defaultLogger } from './logging/logger.ts';
import type { UsageRepository } from './repositories/interface.ts';
import { loadUsageRepository } from './repositories/usage.ts';
import { healthRouter } from './routes/health.ts';
import { createUsageRouter } from './routes/usage.ts';

/** Builds the API. Tests pass their own logger and repository. */
export const createApp = (
  logger: Logger = defaultLogger,
  repository: UsageRepository = loadUsageRepository(),
) => {
  // One line per cold start, so Vercel shows which dataset each instance serves.
  const { rawRecordCount, excludedRecordCount, from, to, sha256 } =
    repository.quality;
  logger.info(
    { rawRecordCount, excludedRecordCount, from, to, sha256 },
    'Usage dataset loaded',
  );

  const app = express();
  app.disable('x-powered-by');
  app.use(httpLogger(logger));
  app.use(healthRouter);
  app.use(API_ROUTE.BASE, createUsageRouter(repository));
  return app;
};

export const app = createApp();
