import { API_ROUTE } from '../shared/constants/routes.ts';
import { Router } from 'express';
import { getHealth } from '../controllers/health.ts';

export const healthRouter = Router();
healthRouter.get(API_ROUTE.HEALTH, getHealth);
