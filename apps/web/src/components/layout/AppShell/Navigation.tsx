import { APP_SECTION } from '../../../shared/constants/routes';
import { Database, LayoutDashboard, Server } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { Hint } from '../../../shared/ui';
import { CONSTANT } from './constant';
import type { NavigationProps } from './interface';
const navigationItems = [
  {
    label: CONSTANT.OVERVIEW,
    href: `#${APP_SECTION.OVERVIEW}`,
    icon: LayoutDashboard,
  },
  {
    label: CONSTANT.SERVICES,
    href: `#${APP_SECTION.SERVICES}`,
    icon: Server,
  },
  {
    label: CONSTANT.DATA_SOURCE,
    href: `#${APP_SECTION.DATA_SOURCE}`,
    icon: Database,
  },
] as const;

export const Navigation = ({ inSheet = false }: NavigationProps) => {
  return (
    <nav aria-label={CONSTANT.WORKSPACE} className="workspace-nav">
      {navigationItems.map(({ href, label, icon: Icon }) => {
        const link = (
          <a href={href}>
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </a>
        );
        return inSheet ? (
          <Dialog.Close asChild key={href}>
            {link}
          </Dialog.Close>
        ) : (
          <Hint key={href} label={label}>
            {link}
          </Hint>
        );
      })}
    </nav>
  );
};
