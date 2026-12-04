import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.ts';
import { createLogger } from '../src/logging/logger.ts';
import type { UsageRepository } from '../src/repositories/interface.ts';
import { loadUsageRepository } from '../src/repositories/usage.ts';

type Line = Record<string, unknown> & {
  level: string;
  msg: string;
  req?: { id: string; method: string; path: string; query: object };
  res?: { statusCode: number };
};

const repository = loadUsageRepository();

/** Runs one request against an app whose logs are captured as parsed JSON lines. */
const call = async (
  path: string,
  init: RequestInit = {},
  repo: UsageRepository = repository,
) => {
  const lines: Line[] = [];
  const logger = createLogger(
    { write: (chunk: string) => void lines.push(JSON.parse(chunk) as Line) },
    'info',
  );
  const server = createApp(logger, repo).listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const { port } = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${port}${path}`, init);
    await response.arrayBuffer();
    // The request line is written when the response finishes on the server.
    await vi.waitFor(() => expect(lines.some((line) => line.req)).toBe(true));
    const request = lines.find((line) => line.req)!;
    return { response, lines, request };
  } finally {
    await server[Symbol.asyncDispose]();
  }
};

describe('request logging', () => {
  it('logs the dataset load once at startup', async () => {
    const { lines } = await call('/health');
    expect(lines[0]).toMatchObject({
      level: 'info',
      msg: 'Usage dataset loaded',
      service: 'pulseops-api',
      rawRecordCount: 241,
      excludedRecordCount: 3,
      from: '2026-10-01',
      to: '2026-10-30',
    });
  });

  it('logs a success with method, full path, query, status and duration', async () => {
    const { request } = await call(
      '/api/v1/services?search=pay&sortBy=errorRate',
    );
    expect(request).toMatchObject({
      level: 'info',
      msg: 'GET /api/v1/services 200',
      req: {
        method: 'GET',
        path: '/api/v1/services',
        query: { search: 'pay', sortBy: 'errorRate' },
      },
      res: { statusCode: 200 },
    });
    expect(request.durationMs).toEqual(expect.any(Number));
    expect(typeof request.time).toBe('string');
  });

  it('logs a validation failure as warn with the reasons', async () => {
    const { request } = await call('/api/v1/summary?from=2026-02-30');
    expect(request).toMatchObject({
      level: 'warn',
      msg: 'GET /api/v1/summary 400',
      res: { statusCode: 400 },
      validation: [{ path: 'from', message: 'Invalid ISO date' }],
    });
  });

  it('logs an unknown route as warn', async () => {
    const { request } = await call('/api/v1/nope');
    expect(request).toMatchObject({
      level: 'warn',
      msg: 'GET /api/v1/nope 404',
    });
    expect(request).not.toHaveProperty('validation');
  });

  it('logs a server error with its stack, but hides it from the client', async () => {
    const broken: UsageRepository = {
      ...repository,
      get records(): never {
        throw new Error('dataset unavailable');
      },
    };
    const { response, request } = await call('/api/v1/summary', {}, broken);
    expect(response.status).toBe(500);
    expect(request).toMatchObject({
      level: 'error',
      msg: 'GET /api/v1/summary 500',
      err: { message: 'dataset unavailable' },
    });
    expect(String((request.err as { stack: string }).stack)).toContain(
      'dataset unavailable',
    );
  });

  it('reuses the Vercel request ID and returns it to the caller', async () => {
    const { response, request } = await call('/health', {
      headers: { 'x-vercel-id': 'fra1::abc123' },
    });
    expect(request.req?.id).toBe('fra1::abc123');
    expect(response.headers.get('x-request-id')).toBe('fra1::abc123');
  });

  it('creates a request ID when none is sent', async () => {
    const { response, request } = await call('/health');
    expect(request.req?.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(response.headers.get('x-request-id')).toBe(request.req?.id);
  });

  it('never logs headers, cookies or client addresses', async () => {
    const { request } = await call('/health', {
      headers: { cookie: 'session=secret', authorization: 'Bearer secret' },
    });
    const text = JSON.stringify(request);
    expect(text).not.toContain('secret');
    expect(request.req).not.toHaveProperty('headers');
    expect(request.req).not.toHaveProperty('remoteAddress');
  });
});
