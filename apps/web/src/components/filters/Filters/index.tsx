import * as Dialog from '@radix-ui/react-dialog';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import {
  resetFilters,
  updateFilters,
} from '../../../hooks/useDashboardFilters';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { Button, Input, Sheet } from '../../../shared/ui';
import type { FiltersProps } from './interface';
import { ActiveFilters, countSheetFilters } from './ActiveFilters';
import { CONSTANT, SEARCH_DEBOUNCE_MS } from './constant';
import { FilterControls } from './FilterControls';

export const Filters = (props: FiltersProps) => {
  const { state, sortable } = props;
  const wide = useMediaQuery('(min-width: 768px)');
  const [draft, setDraft] = useState(state.search);
  const debouncedSearch = useDebouncedValue(draft, SEARCH_DEBOUNCE_MS);
  useEffect(() => {
    updateFilters({ search: debouncedSearch.trim() });
  }, [debouncedSearch]);

  const clearSearch = () => {
    setDraft('');
    updateFilters({ search: '' });
  };
  const reset = () => {
    setDraft('');
    resetFilters();
  };
  const sheetCount = countSheetFilters(state, sortable);
  const canReset = sheetCount > 0 || draft !== '' || state.search !== '';

  const search = (
    <div className="search-field">
      <Search size={16} aria-hidden="true" />
      <Input
        type="search"
        aria-label={CONSTANT.SEARCH}
        placeholder={CONSTANT.SEARCH_PLACEHOLDER}
        value={draft}
        maxLength={100}
        onChange={({ target: { value } }) => setDraft(value)}
      />
      {draft && (
        <button
          type="button"
          className="search-clear"
          aria-label={CONSTANT.CLEAR_SEARCH}
          onClick={clearSearch}
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );

  return (
    <div
      className="filter-bar"
      role="search"
      aria-label={CONSTANT.TOOLBAR_LABEL}
    >
      <div className="filter-row">
        {search}
        {wide ? (
          <>
            <FilterControls {...props} />
            <Button disabled={!canReset} onClick={reset}>
              <RotateCcw size={16} aria-hidden="true" />
              {CONSTANT.RESET}
            </Button>
          </>
        ) : (
          <Sheet
            title={CONSTANT.FILTERS_TITLE}
            description={CONSTANT.FILTERS_DESCRIPTION}
            variant="filters"
            trigger={
              <Button>
                <SlidersHorizontal size={18} aria-hidden="true" />
                {CONSTANT.FILTERS}
                {sheetCount > 0 && (
                  <span className="count-badge">{sheetCount}</span>
                )}
              </Button>
            }
          >
            <div className="filter-sheet">
              <FilterControls {...props} stacked />
              <div className="filter-sheet-actions">
                <Button disabled={!canReset} onClick={reset}>
                  {CONSTANT.RESET}
                </Button>
                <Dialog.Close asChild>
                  <Button className="button--primary">{CONSTANT.DONE}</Button>
                </Dialog.Close>
              </div>
            </div>
          </Sheet>
        )}
      </div>
      <ActiveFilters {...props} onClearSearch={clearSearch} />
    </div>
  );
};
