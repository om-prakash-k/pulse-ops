import type { LucideIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

export interface SelectProps extends ComponentProps<'select'> {
  /** Optional leading icon, as used in the dashboard toolbar. */
  icon?: LucideIcon;
}
export interface BadgeProps {
  tone?: 'healthy' | 'warning' | 'critical' | 'info';
  children: ReactNode;
}

export interface HintProps {
  children: ReactNode;
  label: string;
}

export interface InfoHintProps {
  label: string;
  description: string;
}

export interface SheetProps {
  trigger: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
  variant?: 'detail' | 'navigation' | 'filters';
  /** Decorative leading visual beside the title, such as a service monogram. */
  icon?: ReactNode;
  /** Runs when the sheet closes; call `preventDefault` to move focus elsewhere. */
  onCloseAutoFocus?: (event: Event) => void;
}

export interface EmptyStateProps {
  message: string;
}

export interface ToastProps {
  message: string;
}

export interface ErrorStateProps extends EmptyStateProps {
  onRetry: () => void;
}
