import { useEffect, useState } from 'react';
import { updateFilters } from '../../../hooks/useDashboardFilters';
import { Input } from '../../../shared/ui';
import { CONSTANT } from './constant';
import type { CustomRangeProps } from './interface';

export const CustomRange = ({
  from,
  to,
  min,
  max,
  stacked,
}: CustomRangeProps) => {
  const [draftFrom, setDraftFrom] = useState(from ?? '');
  const [draftTo, setDraftTo] = useState(to ?? '');
  useEffect(() => setDraftFrom(from ?? ''), [from]);
  useEffect(() => setDraftTo(to ?? ''), [to]);
  const invalid = Boolean(draftFrom && draftTo && draftFrom > draftTo);

  const apply = (nextFrom: string, nextTo: string) => {
    if (nextFrom && nextTo && nextFrom <= nextTo)
      updateFilters({ range: 'custom', from: nextFrom, to: nextTo });
  };
  const labelClass = stacked ? 'filter-label' : 'sr-only';
  const bounds = { ...(min && { min }), ...(max && { max }) };

  return (
    <>
      <label className="filter-field">
        <span className={labelClass}>{CONSTANT.FROM}</span>
        <Input
          type="date"
          {...bounds}
          value={draftFrom}
          aria-invalid={invalid}
          aria-describedby={invalid ? 'custom-range-error' : undefined}
          onChange={({ target: { value } }) => {
            setDraftFrom(value);
            apply(value, draftTo);
          }}
        />
      </label>
      <label className="filter-field">
        <span className={labelClass}>{CONSTANT.TO}</span>
        <Input
          type="date"
          {...bounds}
          value={draftTo}
          aria-invalid={invalid}
          aria-describedby={invalid ? 'custom-range-error' : undefined}
          onChange={({ target: { value } }) => {
            setDraftTo(value);
            apply(draftFrom, value);
          }}
        />
      </label>
      {invalid && (
        <p id="custom-range-error" className="field-error" role="alert">
          {CONSTANT.INVALID_RANGE}
        </p>
      )}
    </>
  );
};
