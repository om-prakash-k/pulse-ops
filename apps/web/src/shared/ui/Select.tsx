import type { ComponentProps } from 'react';

export const Select = ({
  className = '',
  ...props
}: ComponentProps<'select'>) => {
  return <select className={`control field ${className}`} {...props} />;
};
