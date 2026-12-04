// Vercel serverless entry point. Vercel serves the web build as static files and
// routes /api/* and /health here (see vercel.json). It reuses the compiled
// Express app, so the API behaves exactly as `pnpm start` does locally. The
// dataset loads once per function instance, when this module is imported.
import { parse } from 'node:querystring';
import { URL } from 'node:url';
import { app } from '../apps/api/dist/app.js';

/**
 * Vercel appends a rewrite's captured segment to the query string
 * (`/api/v1/summary?vercel_route=v1%2Fsummary`). The API rejects unknown query
 * keys, so only that routing key is removed before Express handles the request.
 */
const ROUTE_PARAM = 'vercel_route';

export default (request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  url.searchParams.delete(ROUTE_PARAM);
  request.url = `${url.pathname}${url.search}`;
  // Vercel's Node helpers attach a pre-parsed `request.query` own property,
  // which hides Express's own query getter and still holds the routing key.
  // Replace it with the cleaned query, parsed the way Express 5 does by default
  // (node:querystring), so repeated keys and validation behave as locally.
  Object.defineProperty(request, 'query', {
    value: parse(url.search.slice(1)),
    writable: true,
    configurable: true,
    enumerable: true,
  });
  return app(request, response);
};
