import type { BeforeSendEvent } from '@vercel/analytics/react';
import { parseHash } from '../hooks/useHashLocation';

/**
 * Vercel would report hash-routed URLs as `/`, with filter values in the query.
 * This reports `/#/services?range=7d&q=pay` as `/services`: one entry per page,
 * and no filter values in the stats.
 */
export const toRouteUrl = (url: string) => {
  const { origin, hash } = new URL(url);
  const { path } = parseHash(hash);
  return `${origin}${path || '/'}`;
};

/** Web Analytics hook: report the route URL, not the raw hash URL. */
export const beforeSendAnalytics = (
  event: BeforeSendEvent,
): BeforeSendEvent => ({
  ...event,
  url: toRouteUrl(event.url),
});

/** Speed Insights hook: same URL clean-up, so metrics group by page. */
export const beforeSendSpeedInsights = <Event extends { url: string }>(
  event: Event,
): Event => ({ ...event, url: toRouteUrl(event.url) });
