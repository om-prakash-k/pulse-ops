import type { IncomingMessage, ServerResponse } from 'node:http';
import { parse } from 'node:querystring';

/**
 * Vercel appends a rewrite's captured segment to the query string
 * (`/api/v1/summary?vercel_route=v1%2Fsummary`). The API rejects unknown query
 * keys, so only this routing key is removed before Express sees the request.
 */
export const VERCEL_ROUTE_PARAM = 'vercel_route';

type NodeHandler = (request: IncomingMessage, response: ServerResponse) => void;

/**
 * Wraps the Express app for Vercel's Node runtime. Vercel's helpers attach a
 * pre-parsed `request.query` own property that hides Express's query getter and
 * still holds the routing key, so both the URL and that property are cleaned.
 * The query is parsed like Express 5's default parser (`node:querystring`).
 */
export const createVercelHandler =
  (app: NodeHandler): NodeHandler =>
  (request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    url.searchParams.delete(VERCEL_ROUTE_PARAM);
    request.url = `${url.pathname}${url.search}`;
    Object.defineProperty(request, 'query', {
      value: parse(url.search.slice(1)),
      writable: true,
      configurable: true,
      enumerable: true,
    });
    app(request, response);
  };
