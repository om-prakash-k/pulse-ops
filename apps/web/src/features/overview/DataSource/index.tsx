import { SnapshotSkeleton } from './SnapshotSkeleton';
import { Database } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, Button, ErrorState, Toast } from '../../../shared/ui';
import { APP_SECTION } from '../../../shared/constants/routes';
import { snapshotQuery } from '../../../service/dataSourceService';
import { CONSTANT } from './constant';
import { SnapshotSummary } from './SnapshotSummary';
export const DataSource = () => {
  const client = useQueryClient();
  const {
    data,
    isPending,
    isError,
    isFetching,
    isRefetchError,
    error,
    errorUpdatedAt,
  } = useQuery(snapshotQuery);
  const refresh = () =>
    void client.invalidateQueries({
      queryKey: snapshotQuery.queryKey,
      exact: true,
    });
  return (
    <Card
      id={APP_SECTION.DATA_SOURCE}
      tabIndex={-1}
      aria-labelledby="data-source-heading"
    >
      <div className="card-heading">
        <span className="section-icon">
          <Database size={19} aria-hidden="true" />
        </span>
        <div>
          <h2 id="data-source-heading">{CONSTANT.HEADING}</h2>
          <p>{CONSTANT.SERVICE_USAGE_SNAPSHOT}</p>
        </div>
        {data && (
          <Button disabled={isFetching} onClick={refresh}>
            {isFetching ? CONSTANT.REFRESHING : CONSTANT.REFRESH}
          </Button>
        )}
      </div>
      {isPending && <SnapshotSkeleton />}
      {isError && !data && (
        <ErrorState message={error.message} onRetry={refresh} />
      )}
      {data && <SnapshotSummary data={data} />}
      {isRefetchError && data && (
        <Toast key={errorUpdatedAt} message={CONSTANT.REFRESH_ERROR} />
      )}
    </Card>
  );
};
