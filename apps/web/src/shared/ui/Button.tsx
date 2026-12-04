import type { ComponentProps } from 'react';

export const Button = ({
  className = '',
  type = 'button',
  ...props
}: ComponentProps<'button'>) => {
  return (
    <button type={type} className={`control button ${className}`} {...props} />
  );
};
