/** Hash routes: `#/dashboard?range=7d`. Filters live in the hash query so they survive navigation. */
export const APP_ROUTE = {
  DASHBOARD: '/dashboard',
  SERVICES: '/services',
  INSIGHTS: '/insights',
  DATA_SOURCE: '/data-source',
} as const;

export type AppRoute = (typeof APP_ROUTE)[keyof typeof APP_ROUTE];

/** Pre-routing anchors, redirected so old bookmarks keep working. */
export const LEGACY_ROUTE: Record<string, AppRoute> = {
  '': APP_ROUTE.DASHBOARD,
  '/': APP_ROUTE.DASHBOARD,
  overview: APP_ROUTE.DASHBOARD,
  '/overview': APP_ROUTE.DASHBOARD,
  services: APP_ROUTE.SERVICES,
  insights: APP_ROUTE.INSIGHTS,
  'data-source': APP_ROUTE.DATA_SOURCE,
};

export const MAIN_CONTENT_ID = 'main-content';

export const API_ROUTE = {
  BASE: '/api/v1',
  SUMMARY: '/summary',
  TRENDS: '/usage/trends',
  SERVICES: '/services',
  SERVICE_TRENDS: '/services/trends',
  INSIGHTS: '/insights',
  QUALITY: '/quality',
  QUALITY_RECORDS: '/quality/records',
} as const;
