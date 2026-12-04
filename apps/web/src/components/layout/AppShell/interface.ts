import type { ReactNode } from 'react';

export interface NavigationProps {
  /** Set inside the mobile sheet, which closes and then restores scroll and focus. */
  onNavigate?: () => void;
}

export interface AppShellProps {
  children: ReactNode;
}
