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
    response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: error.message,
        details: error.details,
      },
    });
    return;
  }
  console.error(error);
  response.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred.',
      details: [],
    },
  });
};
