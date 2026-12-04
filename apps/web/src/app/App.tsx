import { SnapshotSkeleton } from '../features/overview/DataSource/SnapshotSkeleton';
import { DashboardSkeleton } from '../features/dashboard/DashboardSkeleton';
import * as Tooltip from '@radix-ui/react-tooltip';
import { AppShell } from '../components/layout/AppShell';
import { lazy, Suspense } from 'react';
import { Card } from '../shared/ui';
import { CONSTANT } from './constant';

const Dashboard = lazy(async () => {
  const { Dashboard } = await import('../features/dashboard');
  return { default: Dashboard };
});

const DataSource = lazy(async () => {
  const { DataSource } = await import('../features/overview/DataSource');
  return { default: DataSource };
});

export const App = () => {
  return (
    <Tooltip.Provider>
      <AppShell>
        <div className="page-heading">
          <h1>{CONSTANT.OVERVIEW}</h1>
          <p>{CONSTANT.OVERVIEW_DESCRIPTION}</p>
        </div>
        <Suspense fallback={<DashboardSkeleton />}>
          <Dashboard />
        </Suspense>
        <Suspense
          fallback={
            <Card>
              <SnapshotSkeleton />
            </Card>
          }
        >
          <DataSource />
        </Suspense>
      </AppShell>
    </Tooltip.Provider>
  );
};
