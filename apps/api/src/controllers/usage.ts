import type { UsageResponse } from '@pulseops/contracts';
import type { RequestHandler } from 'express';
import { QueryValidationError } from '../middleware/api-errors.ts';
import type { UsageRepository } from '../repositories/interface.ts';
import { selectUsage } from '../services/usage.ts';
import { usageQuerySchema } from '../validators/usage-query.ts';
import type { UsageQuery } from '../validators/usage-query.ts';

export const usageHandler = <T>(
  repository: UsageRepository,
  data: (selection: ReturnType<typeof selectUsage>, query: UsageQuery) => T,
): RequestHandler => {
  return (request, response) => {
    const query = usageQuerySchema.safeParse(request.query);
    if (!query.success) {
      throw new QueryValidationError(
        query.error.issues.map(({ path, message }) => ({
          path: path.join('.'),
          message,
        })),
      );
    }
    const selection = selectUsage(repository, query.data);
    const dto: UsageResponse<T> = {
      data: data(selection, query.data),
      meta: selection.meta,
    };
    response.json(dto);
  };
};
