import type { Request, Response } from 'express';
import type { HealthResponse } from '@pulseops/contracts';

export function getHealth(
  _request: Request,
  response: Response<HealthResponse>,
) {
  response.json({ status: 'ok' });
}
