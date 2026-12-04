import express from 'express';
import { loadUsageRepository } from './repositories/usage.ts';
import { healthRouter } from './routes/health.ts';
import { createUsageRouter } from './routes/usage.ts';

export const app = express();
app.disable('x-powered-by');
app.use(healthRouter);
app.use('/api/v1', createUsageRouter(loadUsageRepository()));
