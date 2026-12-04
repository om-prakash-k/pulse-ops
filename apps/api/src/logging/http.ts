import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Response } from 'express';
import type { Logger } from 'pino';
import { pinoHttp } from 'pino-http';

export const REQUEST_ID_HEADER = 'x-request-id';

const headerValue = (request: IncomingMessage, name: string) => {
  const value = request.headers[name];
  return Array.isArray(value) ? value[0] : value;
};

/** Vercel's ID matches its own request view; otherwise reuse the caller's or create one. */
const requestId = (request: IncomingMessage, response: ServerResponse) => {
  const id =
    headerValue(request, 'x-vercel-id') ??
    headerValue(request, REQUEST_ID_HEADER) ??
    randomUUID();
  response.setHeader(REQUEST_ID_HEADER, id);
  return id;
};

/** Express rewrites `url` inside mounted routers; `originalUrl` keeps the full path. */
const fullUrl = (request: IncomingMessage) =>
  (request as IncomingMessage & { originalUrl?: string }).originalUrl ??
  request.url;

const summary = (request: IncomingMessage, response: ServerResponse) =>
  `${request.method} ${target(fullUrl(request)).path} ${response.statusCode}`;

const target = (url: string | undefined) => {
  const { pathname, searchParams } = new URL(url ?? '/', 'http://localhost');
  return { path: pathname, query: Object.fromEntries(searchParams) };
};

/**
 * One structured line per request: method, path, query, status and duration,
 * at `info` (2xx/3xx), `warn` (4xx, with validation details) or `error` (5xx,
 * with the error). Headers, IPs and cookies are never logged.
 */
export const httpLogger = (logger: Logger) =>
  pinoHttp({
    logger,
    genReqId: requestId,
    customLogLevel: (_request, response, error) =>
      error || response.statusCode >= 500
        ? 'error'
        : response.statusCode >= 400
          ? 'warn'
          : 'info',
    customSuccessMessage: summary,
    customErrorMessage: summary,
    customAttributeKeys: { responseTime: 'durationMs' },
    serializers: {
      req: (request: {
        id: string;
        method: string;
        url: string;
        raw?: { originalUrl?: string };
      }) => ({
        id: request.id,
        method: request.method,
        ...target(request.raw?.originalUrl ?? request.url),
      }),
      res: (response: { statusCode: number }) => ({
        statusCode: response.statusCode,
      }),
    },
    // Validation details set by the error handler explain *why* a 400 happened.
    customProps: (_request, response) => {
      const validation = (response as Partial<Response>).locals?.validation;
      return validation ? { validation } : {};
    },
  });
