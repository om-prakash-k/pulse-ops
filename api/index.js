// Vercel serverless entry point. Vercel serves the web build as static files and
// routes /api/* and /health here (see vercel.json). It reuses the compiled
// Express app, so the API behaves exactly as `pnpm start` does locally. The
// dataset loads once per function instance, when this module is imported.
import { URL } from 'node:url';
import { app } from '../apps/api/dist/app.js';

/**
 * Vercel appends a rewrite's captured segment to the query string
 * (`/api/v1/summary?vercel_route=v1%2Fsummary`). The API rejects unknown query
 * keys, so remove only that routing key before Express parses the request.
 */
const ROUTE_PARAM = 'vercel_route';

export default (request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  url.searchParams.delete(ROUTE_PARAM);
  request.url = `${url.pathname}${url.search}`;
  return app(request, response);
};
