import { MAIN_CONTENT_ID } from '../shared/constants/routes';

/** Moves focus to the page content without scrolling, e.g. after a route change. */
export const focusMainContent = () =>
  document.getElementById(MAIN_CONTENT_ID)?.focus({ preventScroll: true });
