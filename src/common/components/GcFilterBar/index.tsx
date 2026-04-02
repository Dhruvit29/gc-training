import React, { useRef, useState } from 'react';
import {
  Box,
  Badge,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  Popover,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import CloseIcon from '@mui/icons-material/Close';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import { FilterDef, FilterChip } from './useGcFilters';

// ---------------------------------------------------------------------------
// Sub-component: MultiSelectFilter
// ---------------------------------------------------------------------------

interface MultiSelectFilterProps {
  def: FilterDef;
  selected: string[];
  onChange: (values: string[]) => void;
}

const MultiSelectFilter: React.FC<MultiSelectFilterProps> = ({ def, selected, onChange }) => {
  const options = def.options ?? [];

  const toggle = (opt: string) => {
    const next = selected.includes(opt)
      ? selected.filter((v) => v !== opt)
      : [...selected, opt];
    onChange(next);
  };

  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
        {def.label}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
        {options.map((opt) => (
          <Chip
            key={opt}
            label={opt}
            size="small"
            onClick={() => toggle(opt)}
            color={selected.includes(opt) ? 'primary' : 'default'}
            variant={selected.includes(opt) ? 'filled' : 'outlined'}
            sx={{ cursor: 'pointer', fontSize: '0.7rem' }}
          />
        ))}
        {options.length === 0 && (
          <Typography variant="caption" color="text.disabled">No options</Typography>
        )}
      </Box>
    </Box>
  );
};

// ---------------------------------------------------------------------------
// Sub-component: DateRangeFilter
// ---------------------------------------------------------------------------

interface DateRangeFilterProps {
  def: FilterDef;
  /** Expects values[0] = fromDate (ISO), values[1] = toDate (ISO) */
  selected: string[];
  onChange: (values: string[]) => void;
}

const DateRangeFilter: React.FC<DateRangeFilterProps> = ({ def, selected, onChange }) => {
  const from = selected[0] ? dayjs(selected[0]) : null;
  const to = selected[1] ? dayjs(selected[1]) : null;

  const setFrom = (d: Dayjs | null) => {
    onChange([d ? d.toISOString() : '', selected[1] ?? '']);
  };
  const setTo = (d: Dayjs | null) => {
    onChange([selected[0] ?? '', d ? d.toISOString() : '']);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box sx={{ mb: 2 }}>
        <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
          {def.label}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <DatePicker
            label="From"
            value={from}
            onChange={setFrom}
            slotProps={{ textField: { size: 'small', sx: { flex: 1 } } }}
          />
          <DatePicker
            label="To"
            value={to}
            onChange={setTo}
            slotProps={{ textField: { size: 'small', sx: { flex: 1 } } }}
          />
        </Box>
      </Box>
    </LocalizationProvider>
  );
};

// ---------------------------------------------------------------------------
// GcFilterBar
// ---------------------------------------------------------------------------

export interface GcFilterBarProps {
  /** Declarative filter definitions — drives which controls are rendered. */
  filters: FilterDef[];
  /** Current values keyed by filter id. */
  values: Record<string, string[]>;
  /** Called when a single filter's selection changes. */
  onValuesChange: (filterId: string, values: string[]) => void;
  /** Clears all filters when called. */
  onClearAll?: () => void;
  /** Badge count of active filter groups. */
  activeFilterCount?: number;
  /** Chips to render below the toolbar. */
  filterChips?: FilterChip[];
  /** Search query value. */
  searchQuery?: string;
  /** Called when search query changes. */
  onSearchChange?: (query: string) => void;
  /** Optional actions slot (e.g. a "Create" button). Rendered on the right of the toolbar. */
  actions?: React.ReactNode;
  /** Placeholder for the search field. */
  searchPlaceholder?: string;
}

/**
 * Generic declarative filter bar.
 *
 * Renders a search field, a filter popover (driven by `filters: FilterDef[]`),
 * and active filter chips below the toolbar. State is managed externally
 * (use the `useGcFilters` hook).
 */
const GcFilterBar: React.FC<GcFilterBarProps> = ({
  filters,
  values,
  onValuesChange,
  onClearAll,
  activeFilterCount = 0,
  filterChips = [],
  searchQuery = '',
  onSearchChange,
  actions,
  searchPlaceholder = 'Search…',
}) => {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);

  const removeChip = (chip: FilterChip) => {
    const current = values[chip.filterId] ?? [];
    onValuesChange(chip.filterId, current.filter((v) => v !== chip.value));
  };

  return (
    <Box>
      {/* Toolbar row */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        {onSearchChange && (
          <TextField
            size="small"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            sx={{ minWidth: 200, flex: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: searchQuery ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => onSearchChange('')}>
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />
        )}

        <Tooltip title="Filters">
          <Badge badgeContent={activeFilterCount} color="primary">
            <Button
              ref={anchorRef}
              size="small"
              variant="outlined"
              startIcon={<TuneIcon fontSize="small" />}
              onClick={() => setPopoverOpen(true)}
              sx={{ textTransform: 'none', whiteSpace: 'nowrap' }}
            >
              Filters
            </Button>
          </Badge>
        </Tooltip>

        {activeFilterCount > 0 && onClearAll && (
          <Button
            size="small"
            variant="text"
            onClick={onClearAll}
            sx={{ textTransform: 'none', color: 'text.secondary' }}
          >
            Clear all
          </Button>
        )}

        {actions && <Box sx={{ ml: 'auto' }}>{actions}</Box>}
      </Box>

      {/* Active filter chips */}
      {filterChips.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
          {filterChips.map((chip) => (
            <Chip
              key={`${chip.filterId}-${chip.value}`}
              label={chip.label}
              size="small"
              onDelete={() => removeChip(chip)}
              sx={{ fontSize: '0.7rem' }}
            />
          ))}
        </Box>
      )}

      {/* Filter popover */}
      <Popover
        open={popoverOpen}
        anchorEl={anchorRef.current}
        onClose={() => setPopoverOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        PaperProps={{ sx: { p: 2, minWidth: 280, maxWidth: 400 } }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Typography variant="subtitle2" fontWeight={600}>Filters</Typography>
          <IconButton size="small" onClick={() => setPopoverOpen(false)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {filters.map((def) =>
          def.type === 'date' ? (
            <DateRangeFilter
              key={def.id}
              def={def}
              selected={values[def.id] ?? []}
              onChange={(vals) => onValuesChange(def.id, vals)}
            />
          ) : (
            <MultiSelectFilter
              key={def.id}
              def={def}
              selected={values[def.id] ?? []}
              onChange={(vals) => onValuesChange(def.id, vals)}
            />
          ),
        )}

        {activeFilterCount > 0 && onClearAll && (
          <Button
            size="small"
            variant="text"
            onClick={() => { onClearAll(); setPopoverOpen(false); }}
            sx={{ textTransform: 'none', color: 'text.secondary', mt: 0.5 }}
          >
            Clear all filters
          </Button>
        )}
      </Popover>
    </Box>
  );
};

export default GcFilterBar;
