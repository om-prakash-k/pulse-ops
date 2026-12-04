import type { ErrorRequestHandler } from 'express';
import type { ApiErrorResponse } from '@pulseops/contracts';

export class QueryValidationError extends Error {
  readonly details: ApiErrorResponse['error']['details'];

  constructor(details: ApiErrorResponse['error']['details']) {
    super('The usage query is invalid.');
    this.details = details;
  }
}

export const handleApiError: ErrorRequestHandler<unknown, ApiErrorResponse> = (
  error: unknown,
  _request,
  response,
  next,
) => {
  if (response.headersSent) {
    next(error);
    return;
  }
  if (error instanceof QueryValidationError) {
    // The request logger adds these to the 400 line, so logs show *why* it failed.
    response.locals.validation = error.details;
    response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: error.message,
        details: error.details,
      },
    });
    return;
  }
  // pino-http logs `response.err` (message and stack) on the 500 request line.
  // The client only ever sees the generic message below.
  (response as typeof response & { err?: unknown }).err =
    error instanceof Error ? error : new Error(String(error));
  response.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred.',
      details: [],
    },
  });
};
