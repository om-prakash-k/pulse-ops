import type { ReactNode } from 'react';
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
