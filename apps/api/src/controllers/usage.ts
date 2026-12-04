import type { RequestHandler } from 'express';
import { QueryValidationError } from '../middleware/api-errors.ts';
import type { UsageRepository } from '../repositories/usage.ts';
import { selectUsage } from '../services/usage.ts';
import { usageQuerySchema } from '../validators/usage-query.ts';
import type { UsageQuery } from '../validators/usage-query.ts';

export function usageHandler(
  repository: UsageRepository,
  data: (
    selection: ReturnType<typeof selectUsage>,
    query: UsageQuery,
  ) => unknown,
): RequestHandler {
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
    response.json({ data: data(selection, query.data), meta: selection.meta });
  };
}
