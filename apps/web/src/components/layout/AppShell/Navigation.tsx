import { APP_ROUTE } from '../../../shared/constants/routes';
import { Database, LayoutDashboard, Server } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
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
  { label: CONSTANT.DATA_SOURCE, route: APP_ROUTE.DATA_SOURCE, icon: Database },
] as const;

export const Navigation = ({ onNavigate }: NavigationProps) => {
  const { path, query } = useHashLocation();
  return (
    <nav aria-label={CONSTANT.WORKSPACE} className="workspace-nav">
      {navigationItems.map(({ route, label, icon: Icon }) => {
        // Links carry the current filters so they persist across pages.
        const link = (
          <a
            href={buildHash(route, query)}
            {...(path === route && { 'aria-current': 'page' })}
            {...(onNavigate && { onClick: onNavigate })}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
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
