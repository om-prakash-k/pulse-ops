import { useMemo, useSyncExternalStore } from 'react';

export interface HashLocation {
  /** Route path such as `/services`. */
  path: string;
  /** Query string without `?`, holding the shared dashboard filters. */
  query: string;
}

const LOCATION_CHANGE_EVENT = 'pulseops:location';

export const parseHash = (hash: string): HashLocation => {
  const value = hash.replace(/^#/, '');
  const separator = value.indexOf('?');
  return separator === -1
    ? { path: value, query: '' }
    : { path: value.slice(0, separator), query: value.slice(separator + 1) };
};

export const buildHash = (path: string, query = '') =>
  `#${path}${query ? `?${query}` : ''}`;

export const readHashLocation = () => parseHash(window.location.hash);

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);
  window.addEventListener('popstate', onChange);
  window.addEventListener(LOCATION_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(LOCATION_CHANGE_EVENT, onChange);
  };
};

const writeHash = (
  method: 'pushState' | 'replaceState',
  path: string,
  query: string,
) => {
  const next = buildHash(path, query);
  if (next === window.location.hash && !window.location.search) return;
  // Drops any real `?search` so only the hash query carries state.
  window.history[method](
    window.history.state,
    '',
    `${window.location.pathname}${next}`,
  );
  window.dispatchEvent(new Event(LOCATION_CHANGE_EVENT));
};

/** Navigates to a route, keeping the current filters unless a query is given. */
export const navigate = (path: string, query = readHashLocation().query) =>
  writeHash('pushState', path, query);

/** Rewrites the current entry, for filter changes and redirects. */
export const replaceLocation = (path: string, query: string) =>
  writeHash('replaceState', path, query);

export const useHashLocation = (): HashLocation => {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return useMemo(() => parseHash(hash), [hash]);
};

/** Link target for a route that carries the current filters along. */
export const useRouteHref = (path: string) => {
  const { query } = useHashLocation();
  return buildHash(path, query);
};
