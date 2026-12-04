import type { EmptyStateProps } from './interface';

export const EmptyState = ({ message }: EmptyStateProps) => {
  return <p className="panel-state">{message}</p>;
};
