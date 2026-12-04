import type { ComponentProps } from 'react';

export const Input = ({
  className = '',
  ...props
}: ComponentProps<'input'>) => {
  return <input className={`control field ${className}`} {...props} />;
};
