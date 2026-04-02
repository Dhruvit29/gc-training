import React, { useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Popover,
  Select,
  SelectChangeEvent,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import TuneIcon from '@mui/icons-material/Tune';
import { useTheme } from '@mui/material/styles';
import { allStatuses } from '../StatusChip/statusUtils';
import {
  useTopics,
  useSubTopicsForTopics,
  useTypes,
  usePriorities,
} from '../hooks/useTicketLookups';

export interface TicketFiltersProps {
  selectedTopics: string[];
  selectedSubTopics: string[];
  selectedStatuses: string[];
  selectedTypes: string[];
  selectedPriorities: string[];
  onTopicsChange: (value: string[]) => void;
  onSubTopicsChange: (value: string[]) => void;
  onStatusesChange: (value: string[]) => void;
  onTypesChange: (value: string[]) => void;
  onPrioritiesChange: (value: string[]) => void;
  /** When true, Type and Priority dropdowns are rendered (admin/RGC only). */
  showTypeAndPriorityFilters?: boolean;
  onCreateTicket?: () => void;
  /** Server-side search query — ticket number or title. */
  searchQuery?: string;
  /** Called whenever the search input changes. */
  onSearchChange?: (q: string) => void;
  /** Created-from date (ISO string, YYYY-MM-DD). Renders date picker when provided. */
  createdFrom?: string;
  /** Called when the created-from date changes. */
  onCreatedFromChange?: (date: string) => void;
  /** Created-to date (ISO string, YYYY-MM-DD). Renders date picker when provided. */
  createdTo?: string;
  /** Called when the created-to date changes. */
  onCreatedToChange?: (date: string) => void;
}

const allStatusValues = allStatuses.map((s) => s.value);

const TicketFilters: React.FC<TicketFiltersProps> = ({
  selectedTopics,
  selectedSubTopics,
  selectedStatuses,
  selectedTypes,
  selectedPriorities,
  onTopicsChange,
  onSubTopicsChange,
  onStatusesChange,
  onTypesChange,
  onPrioritiesChange,
  showTypeAndPriorityFilters = false,
  onCreateTicket,
  searchQuery,
  onSearchChange,
  createdFrom,
  onCreatedFromChange,
  createdTo,
  onCreatedToChange,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const { data: topics = [] } = useTopics();
  const { data: typeDefs = [] } = useTypes();
  const { data: priorityDefs = [] } = usePriorities();

  const [filterAnchorEl, setFilterAnchorEl] = useState<null | HTMLElement>(null);

  // Resolve selected topic names → IDs, then fetch sub-topics in parallel.
  const selectedTopicIds = topics
    .filter((t) => selectedTopics.includes(t.name))
    .map((t) => t.topicId);

  const subTopicResults = useSubTopicsForTopics(selectedTopicIds);

  const availableSubTopics = subTopicResults
    .flatMap((result) => result.data ?? [])
    .map((st) => st.name);

  const allTopicNames = topics.map((t) => t.name);
  const allTypeNames = typeDefs.map((t) => t.name);
  const allPriorityNames = priorityDefs.map((p) => p.name);

  const handleTopicChange = (event: SelectChangeEvent<string[]>) => {
    const { value } = event.target;
    const newTopics = typeof value === 'string' ? value.split(',') : value;
    onTopicsChange(newTopics);
    onSubTopicsChange([]);
  };

  const handleSubTopicChange = (event: SelectChangeEvent<string[]>) => {
    const { value } = event.target;
    onSubTopicsChange(typeof value === 'string' ? value.split(',') : value);
  };

  const handleStatusChange = (event: SelectChangeEvent<string[]>) => {
    const { value } = event.target;
    onStatusesChange(typeof value === 'string' ? value.split(',') : value);
  };

  const handleTypeChange = (event: SelectChangeEvent<string[]>) => {
    const { value } = event.target;
    onTypesChange(typeof value === 'string' ? value.split(',') : value);
  };

  const handlePriorityChange = (event: SelectChangeEvent<string[]>) => {
    const { value } = event.target;
    onPrioritiesChange(typeof value === 'string' ? value.split(',') : value);
  };

  const renderValue = (selected: string[], allOptions: string[]) =>
    selected.length === 0
      ? 'None'
      : selected.length === allOptions.length
        ? 'All'
        : selected.join(', ');

  const labelSx = { fontSize: '0.75rem' };
  const selectSx = { fontSize: '0.8rem' };
  const itemSlotProps = { primary: { style: { fontSize: '0.8rem' } } };

  // Badge count = number of filter groups with at least one active selection
  const activeFilterCount = [
    selectedTopics.length > 0,
    selectedSubTopics.length > 0,
    selectedStatuses.length > 0,
    showTypeAndPriorityFilters && selectedTypes.length > 0,
    showTypeAndPriorityFilters && selectedPriorities.length > 0,
    Boolean(createdFrom),
    Boolean(createdTo),
  ].filter(Boolean).length;

  const handleClearFilters = () => {
    onTopicsChange([]);
    onSubTopicsChange([]);
    onStatusesChange([]);
    onTypesChange([]);
    onPrioritiesChange([]);
    onCreatedFromChange?.('');
    onCreatedToChange?.('');
  };

  // Active filter chips — one per selected value for quick removal
  const filterChips: { key: string; label: string; onDelete: () => void }[] = [
    ...selectedTopics.map((t) => ({
      key: `topic-${t}`,
      label: `Topic: ${t}`,
      onDelete: () => onTopicsChange(selectedTopics.filter((x) => x !== t)),
    })),
    ...selectedSubTopics.map((st) => ({
      key: `subtopic-${st}`,
      label: `Sub Topic: ${st}`,
      onDelete: () => onSubTopicsChange(selectedSubTopics.filter((x) => x !== st)),
    })),
    ...selectedStatuses.map((sv) => ({
      key: `status-${sv}`,
      label: `Status: ${allStatuses.find((s) => s.value === sv)?.label ?? sv}`,
      onDelete: () => onStatusesChange(selectedStatuses.filter((x) => x !== sv)),
    })),
    ...selectedTypes.map((t) => ({
      key: `type-${t}`,
      label: `Type: ${t}`,
      onDelete: () => onTypesChange(selectedTypes.filter((x) => x !== t)),
    })),
    ...selectedPriorities.map((p) => ({
      key: `priority-${p}`,
      label: `Priority: ${p}`,
      onDelete: () => onPrioritiesChange(selectedPriorities.filter((x) => x !== p)),
    })),
    ...(searchQuery ? [{ key: 'search', label: `Search: "${searchQuery}"`, onDelete: () => onSearchChange?.('') }] : []),
    ...(createdFrom ? [{ key: 'createdFrom', label: `From: ${createdFrom}`, onDelete: () => onCreatedFromChange?.('') }] : []),
    ...(createdTo ? [{ key: 'createdTo', label: `To: ${createdTo}`, onDelete: () => onCreatedToChange?.('') }] : []),
  ];

  const handleClearAll = () => {
    handleClearFilters();
    onSearchChange?.('');
  };

  return (
    <Box mb={2}>
      {/* Toolbar: filter icon + search + create button */}
      <Box display="flex" gap={1} alignItems="center">
        {/* Filter icon */}
        <Tooltip title="Filters">
          <IconButton
            size="small"
            onClick={(e) => setFilterAnchorEl(e.currentTarget)}
            color={activeFilterCount > 0 ? 'primary' : 'default'}
            sx={{ p: { xs: 1, sm: 0.5 } }}
          >
            <Badge badgeContent={activeFilterCount} color="primary" max={9}>
              <TuneIcon fontSize="small" />
            </Badge>
          </IconButton>
        </Tooltip>

        {/* Search — full-width flex on mobile */}
        {onSearchChange !== undefined && (
          <TextField
            size="small"
            placeholder="Search by ticket # or title…"
            value={searchQuery ?? ''}
            onChange={(e) => onSearchChange(e.target.value)}
            sx={{ flex: isMobile ? 1 : '0 1 260px', minWidth: isMobile ? 0 : 200 }}
            slotProps={{
              inputLabel: { sx: labelSx },
              htmlInput: { style: { fontSize: '0.8rem' }, 'data-ticket-search': 'true' },
            }}
          />
        )}

        {/* Create ticket – icon-only on mobile, full button on desktop */}
        {onCreateTicket && (
          <Box sx={{ ml: 'auto', flexShrink: 0 }}>
            {isMobile ? (
              <Tooltip title="Create Ticket">
                <IconButton
                  onClick={onCreateTicket}
                  size="small"
                  aria-label="Create Ticket"
                  sx={{
                    backgroundColor: theme.palette.error.main,
                    color: '#fff',
                    '&:hover': { backgroundColor: theme.palette.error.main, opacity: 0.9 },
                    p: 0.75,
                  }}
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            ) : (
              <Button
                variant="contained"
                size="small"
                startIcon={<AddIcon />}
                onClick={onCreateTicket}
                sx={{
                  backgroundColor: theme.palette.error.main,
                  color: '#fff',
                  fontWeight: 'bold',
                  whiteSpace: 'nowrap',
                  '&:hover': { backgroundColor: theme.palette.error.main, opacity: 0.9 },
                }}
              >
                Create Ticket
              </Button>
            )}
          </Box>
        )}
      </Box>

      {/* Filter popover */}
      <Popover
        open={Boolean(filterAnchorEl)}
        anchorEl={filterAnchorEl}
        onClose={() => setFilterAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{ paper: { sx: { p: 2, width: 260 } } }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1.5}>
          <Typography variant="subtitle2" fontWeight={600}>
            Filters
          </Typography>
          {activeFilterCount > 0 && (
            <Button size="small" color="inherit" sx={{ fontSize: '0.72rem', p: 0 }} onClick={handleClearFilters}>
              Clear all
            </Button>
          )}
        </Box>

        <Box display="flex" flexDirection="column" gap={1.5}>
          {/* Topic */}
          <FormControl size="small" fullWidth>
            <InputLabel sx={labelSx}>Topic</InputLabel>
            <Select
              multiple
              value={selectedTopics}
              onChange={handleTopicChange}
              input={<OutlinedInput label="Topic" />}
              renderValue={(s) => renderValue(s as string[], allTopicNames)}
              sx={selectSx}
              MenuProps={{ PaperProps: { style: { maxHeight: 320 } } }}
            >
              {topics.map((topic) => (
                <MenuItem key={topic.topicId} value={topic.name} dense>
                  <Checkbox checked={selectedTopics.includes(topic.name)} size="small" sx={{ p: 0.5 }} />
                  <ListItemText primary={topic.name} slotProps={itemSlotProps} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Sub Topic */}
          <FormControl size="small" fullWidth disabled={availableSubTopics.length === 0}>
            <InputLabel sx={labelSx}>Sub Topic</InputLabel>
            <Select
              multiple
              value={selectedSubTopics}
              onChange={handleSubTopicChange}
              input={<OutlinedInput label="Sub Topic" />}
              renderValue={(s) => renderValue(s as string[], availableSubTopics)}
              sx={selectSx}
              MenuProps={{ PaperProps: { style: { maxHeight: 320 } } }}
            >
              {availableSubTopics.map((subTopic) => (
                <MenuItem key={subTopic} value={subTopic} dense>
                  <Checkbox checked={selectedSubTopics.includes(subTopic)} size="small" sx={{ p: 0.5 }} />
                  <ListItemText primary={subTopic} slotProps={itemSlotProps} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Status */}
          <FormControl size="small" fullWidth>
            <InputLabel sx={labelSx}>Status</InputLabel>
            <Select
              multiple
              value={selectedStatuses}
              onChange={handleStatusChange}
              input={<OutlinedInput label="Status" />}
              renderValue={(s) => renderValue(s as string[], allStatusValues)}
              sx={selectSx}
            >
              {allStatuses.map((status) => (
                <MenuItem key={status.value} value={status.value} dense>
                  <Checkbox checked={selectedStatuses.includes(status.value)} size="small" sx={{ p: 0.5 }} />
                  <ListItemText primary={status.label} slotProps={itemSlotProps} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Type — admin/RGC only */}
          {showTypeAndPriorityFilters && (
            <FormControl size="small" fullWidth>
              <InputLabel sx={labelSx}>Type</InputLabel>
              <Select
                multiple
                value={selectedTypes}
                onChange={handleTypeChange}
                input={<OutlinedInput label="Type" />}
                renderValue={(s) => renderValue(s as string[], allTypeNames)}
                sx={selectSx}
              >
                {typeDefs.map((type) => (
                  <MenuItem key={type.typeId} value={type.name} dense>
                    <Checkbox checked={selectedTypes.includes(type.name)} size="small" sx={{ p: 0.5 }} />
                    <ListItemText primary={type.name} slotProps={itemSlotProps} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {/* Priority — admin/RGC only */}
          {showTypeAndPriorityFilters && (
            <FormControl size="small" fullWidth>
              <InputLabel sx={labelSx}>Priority</InputLabel>
              <Select
                multiple
                value={selectedPriorities}
                onChange={handlePriorityChange}
                input={<OutlinedInput label="Priority" />}
                renderValue={(s) => renderValue(s as string[], allPriorityNames)}
                sx={selectSx}
              >
                {priorityDefs.map((priority) => (
                  <MenuItem key={priority.priorityId} value={priority.name} dense>
                    <Checkbox checked={selectedPriorities.includes(priority.name)} size="small" sx={{ p: 0.5 }} />
                    <ListItemText primary={priority.name} slotProps={itemSlotProps} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {/* Date range — only for AllTickets */}
          {onCreatedFromChange !== undefined && (
            <>
              <Divider sx={{ my: 0.5 }} />
              <TextField
                size="small"
                type="date"
                label="Created From"
                value={createdFrom ?? ''}
                onChange={(e) => onCreatedFromChange(e.target.value)}
                fullWidth
                slotProps={{ inputLabel: { shrink: true, sx: labelSx }, htmlInput: { style: { fontSize: '0.8rem' } } }}
              />
              <TextField
                size="small"
                type="date"
                label="Created To"
                value={createdTo ?? ''}
                onChange={(e) => onCreatedToChange?.(e.target.value)}
                fullWidth
                slotProps={{ inputLabel: { shrink: true, sx: labelSx }, htmlInput: { style: { fontSize: '0.8rem' } } }}
              />
            </>
          )}
        </Box>
      </Popover>

      {/* Active filter chips */}
      {filterChips.length > 0 && (
        <Box display="flex" gap={0.5} flexWrap="wrap" mt={1}>
          {filterChips.map((chip) => (
            <Chip
              key={chip.key}
              label={chip.label}
              size="small"
              onDelete={chip.onDelete}
              sx={{ height: 22, fontSize: '0.7rem' }}
            />
          ))}
          {filterChips.length > 1 && (
            <Chip
              label="Clear all"
              size="small"
              variant="outlined"
              onClick={handleClearAll}
              sx={{ height: 22, fontSize: '0.7rem' }}
            />
          )}
        </Box>
      )}
    </Box>
  );
};

export default TicketFilters;
