import { useIsFetching } from '@tanstack/react-query';
import { CONSTANT } from './constant';

/** Thin bar under the topbar while any query is loading, on every page. */
export const RouteProgress = () => {
  const fetching = useIsFetching();
  return fetching > 0 ? (
    <div
      className="route-progress"
      role="progressbar"
      aria-label={CONSTANT.LOADING_DATA}
    />
  ) : null;
};
