import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

// jsdom has no matchMedia. Report a wide desktop screen and no reduced motion.
const matchMedia = (query: string): MediaQueryList => ({
  matches: query.includes('min-width'),
  media: query,
  onchange: null,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  addListener: () => undefined,
  removeListener: () => undefined,
  dispatchEvent: () => false,
});

beforeEach(() => {
  window.matchMedia = matchMedia;
  // jsdom does not implement scrolling; route changes call it.
  window.scrollTo = () => undefined;
  window.history.replaceState(null, '', '/#/dashboard');
});

afterEach(() => cleanup());
