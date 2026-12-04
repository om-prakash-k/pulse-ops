import type { FiltersProps } from '../interface';

export interface FilterControlsProps extends FiltersProps {
  /** Shows visible field labels when the controls sit in the mobile sheet. */
  stacked?: boolean;
}

export interface ActiveFiltersProps extends FiltersProps {
  onClearSearch: () => void;
}

export interface CustomRangeProps {
  from: string | null;
  to: string | null;
  min: string | null;
  max: string | null;
  stacked: boolean;
}
