import { ChevronDown } from 'lucide-react';
import type { SelectProps } from './interface';

export const Select = ({
  className = '',
  icon: Icon,
  ...props
}: SelectProps) => {
  return (
    <span className={`select ${Icon ? 'select--icon' : ''} ${className}`}>
      {Icon && <Icon className="select-icon" size={16} aria-hidden="true" />}
      <select className="control field" {...props} />
      <ChevronDown className="select-chevron" size={16} aria-hidden="true" />
    </span>
  );
};
