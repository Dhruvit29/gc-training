import { useState, useCallback, useMemo } from 'react';

export type FilterType = 'multi-select' | 'date';

export interface FilterDef {
  id: string;
  label: string;
  type: FilterType;
  /** Options for multi-select filters. Not required for date filters. */
  options?: string[];
}

export interface FilterChip {
  filterId: string;
  value: string;
  label: string;
}

export interface UseGcFiltersReturn {
  filterValues: Record<string, string[]>;
  setFilterValue: (filterId: string, values: string[]) => void;
  clearAllFilters: () => void;
  activeFilterCount: number;
  filterChips: FilterChip[];
}

/**
 * Generic filter state manager for GcFilterBar.
 * Accepts a FilterDef[] and maintains Record<filterId, string[]> selection state.
 */
export const useGcFilters = (filterDefs: FilterDef[]): UseGcFiltersReturn => {
  const [filterValues, setFilterValues] = useState<Record<string, string[]>>(
    () => Object.fromEntries(filterDefs.map((f) => [f.id, []])),
  );

  const setFilterValue = useCallback((filterId: string, values: string[]) => {
    setFilterValues((prev) => ({ ...prev, [filterId]: values }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilterValues(Object.fromEntries(filterDefs.map((f) => [f.id, []])));
  }, [filterDefs]);

  const activeFilterCount = useMemo(
    () => Object.values(filterValues).filter((v) => v.length > 0).length,
    [filterValues],
  );

  const filterChips = useMemo<FilterChip[]>(() => {
    const chips: FilterChip[] = [];
    for (const def of filterDefs) {
      const values = filterValues[def.id] ?? [];
      for (const value of values) {
        chips.push({ filterId: def.id, value, label: `${def.label}: ${value}` });
      }
    }
    return chips;
  }, [filterDefs, filterValues]);

  return { filterValues, setFilterValue, clearAllFilters, activeFilterCount, filterChips };
};
