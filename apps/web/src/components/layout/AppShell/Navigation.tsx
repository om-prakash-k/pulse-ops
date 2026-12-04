import { APP_ROUTE } from '../../../shared/constants/routes';
import { Database, LayoutDashboard, Lightbulb, Server } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { useAlertCount } from '../../../hooks/useAlertCount';
import { buildHash, useHashLocation } from '../../../hooks/useHashLocation';
import { Hint } from '../../../shared/ui';
import { CONSTANT } from './constant';
import type { NavigationProps } from './interface';

const navigationItems = [
  {
    label: CONSTANT.DASHBOARD,
    route: APP_ROUTE.DASHBOARD,
    icon: LayoutDashboard,
  },
  { label: CONSTANT.SERVICES, route: APP_ROUTE.SERVICES, icon: Server },
  { label: CONSTANT.INSIGHTS, route: APP_ROUTE.INSIGHTS, icon: Lightbulb },
  { label: CONSTANT.DATA_SOURCE, route: APP_ROUTE.DATA_SOURCE, icon: Database },
] as const;

export const Navigation = ({ onNavigate }: NavigationProps) => {
  const { path, query } = useHashLocation();
  const alertCount = useAlertCount();
  return (
    <nav aria-label={CONSTANT.WORKSPACE} className="workspace-nav">
      {navigationItems.map(({ route, label, icon: Icon }) => {
        const showAlerts = route === APP_ROUTE.INSIGHTS && alertCount > 0;
        // Links carry the current filters so they persist across pages.
        const link = (
          <a
            href={buildHash(route, query)}
            {...(path === route && { 'aria-current': 'page' })}
            {...(onNavigate && { onClick: onNavigate })}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
            {showAlerts && (
              <strong className="nav-badge">
                {alertCount}
                <span className="sr-only"> {CONSTANT.ALERTS}</span>
              </strong>
            )}
          </a>
        );
        return onNavigate ? (
          <Dialog.Close asChild key={route}>
            {link}
          </Dialog.Close>
        ) : (
          <Hint key={route} label={label}>
            {link}
          </Hint>
        );
      })}
    </nav>
  );
};
