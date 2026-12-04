import { lazy, type LazyExoticComponent, type ComponentType } from 'react';
import { readHashLocation, replaceLocation } from '../hooks/useHashLocation';
import {
  APP_ROUTE,
  LEGACY_ROUTE,
  type AppRoute,
} from '../shared/constants/routes';
import { CONSTANT } from './constant';

interface RouteDefinition {
  title: string;
  /** Each page is its own chunk, so navigating shows the page skeleton first. */
  Page: LazyExoticComponent<ComponentType>;
}

export const ROUTES: Record<AppRoute, RouteDefinition> = {
  [APP_ROUTE.DASHBOARD]: {
    title: CONSTANT.DASHBOARD,
    Page: lazy(async () => ({
      default: (await import('../features/dashboard')).DashboardPage,
    })),
  },
  [APP_ROUTE.SERVICES]: {
    title: CONSTANT.SERVICES,
    Page: lazy(async () => ({
      default: (await import('../features/services')).ServicesPage,
    })),
  },
  [APP_ROUTE.INSIGHTS]: {
    title: CONSTANT.INSIGHTS,
    Page: lazy(async () => ({
      default: (await import('../features/insights')).InsightsPage,
    })),
  },
  [APP_ROUTE.DATA_SOURCE]: {
    title: CONSTANT.DATA_SOURCE,
    Page: lazy(async () => ({
      default: (await import('../features/data-source')).DataSourcePage,
    })),
  },
};

export const isAppRoute = (path: string): path is AppRoute =>
  Object.hasOwn(ROUTES, path);

/**
 * Rewrites the URL into `#/route?filters`: maps legacy anchors such as
 * `#overview`, moves an old `?query` into the hash, and sends unknown routes to
 * the dashboard.
 */
export const normalizeLocation = () => {
  const { path, query } = readHashLocation();
  const legacyQuery = window.location.search.replace(/^\?/, '');
  const route = isAppRoute(path)
    ? path
    : (LEGACY_ROUTE[path] ?? APP_ROUTE.DASHBOARD);
  replaceLocation(route, query || legacyQuery);
};
