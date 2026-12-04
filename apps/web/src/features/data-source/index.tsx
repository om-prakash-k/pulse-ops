import { useQuery, useQueryClient } from '@tanstack/react-query';
import { RotateCw } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { PageSkeleton } from '../../components/layout/PageSkeleton';
import {
  snapshotQuery,
  USAGE_QUERY_ROOT,
} from '../../service/dataSourceService';
import { Button, Card, ErrorState, Toast } from '../../shared/ui';
import { AuditRecords } from './AuditRecords';
import { CONSTANT } from './constant';
import { QualityChecks } from './QualityChecks';
import { SnapshotStats } from './SnapshotStats';
import { SourceIntegrity } from './SourceIntegrity';

export const DataSourcePage = () => {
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
  /** Refreshes the snapshot and every dashboard query, so all pages stay in step. */
  const refresh = () =>
    void client.invalidateQueries({ queryKey: USAGE_QUERY_ROOT });

  return (
    <>
      <PageHeader
        title={CONSTANT.TITLE}
        description={CONSTANT.DESCRIPTION}
        actions={
          data && (
            <Button disabled={isFetching} onClick={refresh}>
              <RotateCw
                size={16}
                aria-hidden="true"
                className={isFetching ? 'spin' : undefined}
              />
              {isFetching ? CONSTANT.REFRESHING : CONSTANT.REFRESH}
            </Button>
          )
        }
      />
      {isPending && <PageSkeleton heading={false} filters={false} />}
      {isError && !data && (
        <Card>
          <ErrorState message={error.message} onRetry={refresh} />
        </Card>
      )}
      {data && (
        <div
          className={`page-stack ${isFetching ? 'is-updating' : ''}`}
          aria-busy={isFetching}
        >
          <Card>
            <SnapshotStats data={data} />
          </Card>
          <div className="source-grid">
            <QualityChecks data={data} />
            <SourceIntegrity data={data} />
          </div>
          <AuditRecords />
        </div>
      )}
      {isRefetchError && data && (
        <Toast key={errorUpdatedAt} message={CONSTANT.REFRESH_ERROR} />
      )}
    </>
  );
};
