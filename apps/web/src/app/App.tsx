import * as Tooltip from '@radix-ui/react-tooltip';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { beforeSendAnalytics, beforeSendSpeedInsights } from '../lib/analytics';
import { Suspense, useEffect, useRef } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { PageSkeleton } from '../components/layout/PageSkeleton';
import { useHashLocation } from '../hooks/useHashLocation';
import { focusMainContent } from '../lib/focus';
import { CONSTANT } from './constant';
import { isAppRoute, normalizeLocation, ROUTES } from './routes';

export const App = () => {
  const { path } = useHashLocation();
  const route = isAppRoute(path) ? path : null;
  const firstRender = useRef(true);

  // Typed or legacy hashes such as `#overview` resolve to a real page.
  useEffect(() => {
    if (!route) normalizeLocation();
  }, [route]);

  useEffect(() => {
    if (!route) return;
    document.title = `${ROUTES[route].title}${CONSTANT.TITLE_SEPARATOR}${CONSTANT.PRODUCT_NAME}`;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // A new page starts at the top, and focus follows for keyboard and screen reader users.
    window.scrollTo(0, 0);
    focusMainContent();
  }, [route]);

  if (!route) return null;
  const { Page } = ROUTES[route];
  return (
    <Tooltip.Provider>
      <AppShell>
        <Suspense key={route} fallback={<PageSkeleton />}>
          <Page />
        </Suspense>
      </AppShell>
      {/* Free Vercel tiers (cookieless visits and real-user performance),
          inactive until enabled in the project dashboard. Vercel's script only
          notices path changes, never hash changes. With `route` set it stops
          auto-tracking and sends a page view per route change, so filter edits
          on the same page don't count as visits. */}
      <Analytics route={route} path={route} beforeSend={beforeSendAnalytics} />
      <SpeedInsights route={route} beforeSend={beforeSendSpeedInsights} />
    </Tooltip.Provider>
  );
};
