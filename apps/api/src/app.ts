import express from 'express';
import { healthRouter } from './routes/health.ts';

export const app = express();
app.disable('x-powered-by');
app.use(healthRouter);
