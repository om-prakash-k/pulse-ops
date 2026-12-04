import type { ComponentProps } from 'react';

export const Card = ({
  className = '',
  ...props
}: ComponentProps<'section'>) => {
  return <section className={`panel ${className}`} {...props} />;
};
