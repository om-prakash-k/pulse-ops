import type { BadgeProps } from './interface';

export const Badge = ({ tone = 'info', children }: BadgeProps) => {
  return <span className={`badge badge--${tone}`}>{children}</span>;
};
