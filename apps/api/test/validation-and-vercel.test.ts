import type { IncomingMessage, ServerResponse } from 'node:http';
import { describe, expect, it, vi } from 'vitest';
import { usageQuerySchema } from '../src/validators/usage-query.ts';
import { createVercelHandler } from '../src/vercel.ts';

describe('usageQuerySchema', () => {
  it('accepts a full query and normalises search', () => {
    expect(
      usageQuerySchema.parse({
        service: 'search',
        from: '2026-10-01',
        to: '2026-10-07',
        search: '  PAY ',
        sortBy: 'errorRate',
        sortOrder: 'asc',
      }),
    ).toMatchObject({ search: 'pay', sortBy: 'errorRate' });
  });

  it.each([
    [{ from: '2026-10-20', to: '2026-10-01' }],
    [{ unknown: '1' }],
    [{ sortBy: 'cpu' }],
    [{ service: 'billing' }],
    [{ search: ['a', 'b'] }],
    [{ from: '2026-02-30' }],
  ])('rejects %o', (query) => {
    expect(usageQuerySchema.safeParse(query).success).toBe(false);
  });
});

/** A request as Vercel delivers it: helpers already attached `query`. */
const vercelRequest = (url: string) => {
  const request = { url } as IncomingMessage & { query?: unknown };
  Object.defineProperty(request, 'query', {
    configurable: true,
    enumerable: true,
    value: Object.fromEntries(new URL(url, 'http://x').searchParams),
    writable: true,
  });
  return request;
};

describe('createVercelHandler', () => {
  const run = (url: string) => {
    const app = vi.fn();
    const request = vercelRequest(url);
    createVercelHandler(app)(request, {} as ServerResponse);
    expect(app).toHaveBeenCalledOnce();
    return request;
  };

  it('removes the rewrite param from the URL and the pre-parsed query', () => {
    const request = run(
      '/api/v1/services?sortBy=requests&search=pay&vercel_route=v1%2Fservices',
    );
    expect(request.url).toBe('/api/v1/services?sortBy=requests&search=pay');
    expect(request.query).toEqual({ sortBy: 'requests', search: 'pay' });
  });

  it('leaves other unknown keys for the API to reject', () => {
    const request = run('/api/v1/summary?vercel_route=x&bogus=1');
    expect(request.query).toEqual({ bogus: '1' });
  });

  it('keeps repeated keys as arrays, like Express', () => {
    const request = run('/api/v1/summary?search=a&search=b&vercel_route=x');
    expect(request.query).toEqual({ search: ['a', 'b'] });
  });

  it('handles a request with no query string', () => {
    const request = run('/health');
    expect(request.url).toBe('/health');
    expect(request.query).toEqual({});
  });
});
