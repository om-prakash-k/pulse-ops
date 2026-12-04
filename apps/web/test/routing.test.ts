import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { isAppRoute, normalizeLocation } from '../src/app/routes';
import {
  defaultSortOrder,
  resetFilters,
  updateFilters,
  useDashboardFilters,
} from '../src/hooks/useDashboardFilters';
import {
  buildHash,
  navigate,
  parseHash,
  useHashLocation,
} from '../src/hooks/useHashLocation';

describe.concurrent('hash helpers', () => {
  it('splits a hash into route and query', () => {
    expect(parseHash('#/services?range=7d')).toEqual({
      path: '/services',
      query: 'range=7d',
    });
    expect(parseHash('')).toEqual({ path: '', query: '' });
    expect(buildHash('/insights', '')).toBe('#/insights');
  });

  it('only accepts real routes', () => {
    expect(isAppRoute('/services')).toBe(true);
    expect(isAppRoute('constructor')).toBe(false);
    expect(isAppRoute('/nope')).toBe(false);
  });
});

// These share `window.location`, so they run one after another.
describe('location and URL filters', () => {
  const go = (url: string) => window.history.replaceState(null, '', url);

  it.each([
    ['/#overview', '#/dashboard'],
    ['/#services', '#/services'],
    ['/#/nope', '#/dashboard'],
    ['/?range=7d#data-source', '#/data-source?range=7d'],
  ])('normalises %s to %s', (url, expected) => {
    go(url);
    normalizeLocation();
    expect(window.location.hash).toBe(expected);
    expect(window.location.search).toBe('');
  });

  it('navigates while keeping the current filters', () => {
    go('/#/dashboard?q=pay');
    const { result } = renderHook(() => useHashLocation());
    act(() => navigate('/services'));
    expect(result.current).toEqual({ path: '/services', query: 'q=pay' });
  });

  it('reads filters from the URL and falls back on bad values', () => {
    go('/#/services?service=search&range=99d&sort=cpu&q=pay');
    const { result } = renderHook(() => useDashboardFilters());
    expect(result.current).toMatchObject({
      service: 'search',
      range: '30d',
      sortBy: 'requests',
      sortOrder: 'desc',
      search: 'pay',
    });
  });

  it('writes only non-default filters and resets cleanly', () => {
    go('/#/services');
    const { result } = renderHook(() => useDashboardFilters());
    // The UI always sends a new sort key with its default order.
    act(() =>
      updateFilters({
        range: '7d',
        sortBy: 'serviceId',
        sortOrder: defaultSortOrder('serviceId'),
      }),
    );
    // serviceId sorts ascending by default, so no `order` param is written.
    expect(window.location.hash).toBe('#/services?range=7d&sort=serviceId');
    expect(result.current.sortOrder).toBe('asc');
    act(() => resetFilters());
    expect(window.location.hash).toBe('#/services');
  });
});
