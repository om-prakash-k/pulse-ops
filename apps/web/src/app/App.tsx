import * as Tooltip from '@radix-ui/react-tooltip';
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
    </Tooltip.Provider>
  );
};
