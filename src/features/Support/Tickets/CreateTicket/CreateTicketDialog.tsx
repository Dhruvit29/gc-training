import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormHelperText,
  Grid2,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useTopics, useSubTopics, useTypes, usePriorities, useStudentByBkId } from '../hooks/useTicketLookups';
import { getFieldSchema, getSubTopicDefaults, FieldConfig } from '../config/ticketFormSchema';
import useUserRole from '../../../../common/hooks/useUserRole';

// ---------------------------------------------------------------------------
// Public form-value type — consumed by parent (Tickets/index.tsx)
// ---------------------------------------------------------------------------

export interface NewTicketFormValues {
  title: string;
  topicId: number;
  subTopicId: number;
  typeId: number;
  priorityId: number;
  dueDate: string;
  comment: string;
  /** Serialised later as JSON → metadata in TicketCreateRequest */
  dynamicFields: Record<string, string>;
}

// ---------------------------------------------------------------------------
// Internal types
// ---------------------------------------------------------------------------

interface StaticErrors {
  title: string;
  topicId: string;
  subTopicId: string;
  typeId: string;
  comment: string;
}

interface CreateTicketDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: NewTicketFormValues) => void;
}

// ---------------------------------------------------------------------------
// Constants — match compact sizing used by TicketFilters
// ---------------------------------------------------------------------------

const labelSx = { fontSize: '0.75rem' };
const inputSx = { fontSize: '0.8rem' };

/**
 * Fields that can be auto-populated from the student registration lookup.
 * Keys match the dynamic field keys in ticketFormSchema.
 */
const BKID_AUTOFILL_MAP: Record<string, keyof { name: string; className: string; level: string; center: string }> = {
  name: 'name',
  className: 'className',
  level: 'level',
  center: 'center',
};

const initialFormValues: NewTicketFormValues = {
  title: '',
  topicId: 0,
  subTopicId: 0,
  typeId: 0,
  priorityId: 0,
  dueDate: '',
  comment: '',
  dynamicFields: {},
};

const initialErrors: StaticErrors = {
  title: '',
  topicId: '',
  subTopicId: '',
  typeId: '',
  comment: '',
};

// ---------------------------------------------------------------------------
// Validation helpers
// ---------------------------------------------------------------------------

const validateStatic = (form: NewTicketFormValues): StaticErrors => ({
  title: form.title.trim() ? '' : 'Title is required',
  topicId: form.topicId > 0 ? '' : 'Topic is required',
  subTopicId: form.subTopicId > 0 ? '' : 'Sub topic is required',
  typeId: form.typeId > 0 ? '' : 'Type is required',
  comment: form.comment.trim() ? '' : 'Description is required',
});

const validateDynamic = (
  dynamicFields: Record<string, string>,
  schema: FieldConfig[]
): Record<string, string> => {
  const errs: Record<string, string> = {};
  schema.forEach((f) => {
    if (f.required && !(dynamicFields[f.key] ?? '').trim()) {
      errs[f.key] = `${f.label} is required`;
    }
  });
  return errs;
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const CreateTicketDialog: React.FC<CreateTicketDialogProps> = ({
  open,
  onClose,
  onSubmit,
}) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  const [form, setForm] = useState<NewTicketFormValues>(initialFormValues);
  const [errors, setErrors] = useState<StaticErrors>(initialErrors);
  const [dynamicErrors, setDynamicErrors] = useState<Record<string, string>>({});
  // UX4 — tracks which dynamic fields were auto-filled by the BKID lookup
  const [autoFilledKeys, setAutoFilledKeys] = useState<Set<string>>(new Set());

  const { isAdmin, isRgc } = useUserRole();
  const canEditTypePriority = isAdmin || isRgc;

  const { data: topics = [], isLoading: topicsLoading } = useTopics();
  const { data: subTopics = [] } = useSubTopics(form.topicId);
  const { data: types = [], isLoading: typesLoading } = useTypes();
  const { data: priorities = [], isLoading: prioritiesLoading } = usePriorities();

  // Derive schema from selected topic + sub-topic names
  const selectedTopicName = topics.find((t) => t.topicId === form.topicId)?.name ?? '';
  const selectedSubTopicName = subTopics.find((st) => st.subTopicId === form.subTopicId)?.name ?? '';
  const dynamicSchema: FieldConfig[] =
    form.subTopicId > 0 ? getFieldSchema(selectedTopicName, selectedSubTopicName) : [];

  // UX4 — BKID auto-populate: only active when schema includes a bkId field.
  const hasBkIdField = dynamicSchema.some((f) => f.key === 'bkId');
  const bkIdValue = form.dynamicFields['bkId'] ?? '';
  const { data: studentInfo, isFetching: studentFetching } = useStudentByBkId(
    hasBkIdField ? bkIdValue : ''
  );

  // When student info arrives, fill in matching fields that are still empty.
  useEffect(() => {
    if (!studentInfo) return;
    const updates: Record<string, string> = {};
    for (const [fieldKey, studentKey] of Object.entries(BKID_AUTOFILL_MAP)) {
      if (dynamicSchema.some((f) => f.key === fieldKey)) {
        const currentVal = form.dynamicFields[fieldKey] ?? '';
        const studentVal = studentInfo[studentKey] ?? '';
        if (!currentVal && studentVal) {
          updates[fieldKey] = studentVal;
        }
      }
    }
    if (Object.keys(updates).length > 0) {
      setForm((prev) => ({
        ...prev,
        dynamicFields: { ...prev.dynamicFields, ...updates },
      }));
      setAutoFilledKeys((prev) => new Set([...prev, ...Object.keys(updates)]));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentInfo]);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const reset = () => {
    setForm(initialFormValues);
    setErrors(initialErrors);
    setDynamicErrors({});
    setAutoFilledKeys(new Set());
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleTopicChange = (id: number) => {
    setForm({ ...form, topicId: id, subTopicId: 0, typeId: 0, priorityId: 0, dynamicFields: {} });
    setErrors({ ...errors, topicId: '' });
    setDynamicErrors({});
    setAutoFilledKeys(new Set());
  };

  const handleSubTopicChange = (id: number) => {
    const subTopicName = subTopics.find((st) => st.subTopicId === id)?.name ?? '';
    const topicName = topics.find((t) => t.topicId === form.topicId)?.name ?? '';
    const defaults = getSubTopicDefaults(topicName, subTopicName);
    const defaultTypeId = defaults ? (types.find((t) => t.code === defaults.defaultTypeCode)?.typeId ?? 0) : 0;
    const defaultPriorityId = defaults ? (priorities.find((p) => p.code === defaults.defaultPriorityCode)?.priorityId ?? 0) : 0;
    setForm({ ...form, subTopicId: id, typeId: defaultTypeId, priorityId: defaultPriorityId, dynamicFields: {} });
    setErrors({ ...errors, subTopicId: '' });
    setDynamicErrors({});
    setAutoFilledKeys(new Set());
  };

  const handleDynamicChange = (key: string, value: string) => {
    setForm({ ...form, dynamicFields: { ...form.dynamicFields, [key]: value } });
    if (dynamicErrors[key]) {
      setDynamicErrors({ ...dynamicErrors, [key]: '' });
    }
    // Clear auto-fill badge when user manually edits the field
    if (autoFilledKeys.has(key)) {
      setAutoFilledKeys((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  const handleSubmit = () => {
    const newErrors = validateStatic(form);
    const newDynErrors = validateDynamic(form.dynamicFields, dynamicSchema);
    setErrors(newErrors);
    setDynamicErrors(newDynErrors);
    if (
      Object.values(newErrors).some((m) => m !== '') ||
      Object.values(newDynErrors).some((m) => m !== '')
    )
      return;

    onSubmit(form);
    reset();
  };

  // ---------------------------------------------------------------------------
  // Dynamic field renderer
  // ---------------------------------------------------------------------------

  const renderDynamicField = (field: FieldConfig) => {
    const value = form.dynamicFields[field.key] ?? '';
    const error = dynamicErrors[field.key] ?? '';
    const isTextArea = field.inputType === 'textarea';
    const isSelect = field.inputType === 'select';
    const colSize = isTextArea ? 12 : 6;
    const isBkId = field.key === 'bkId';
    const isAutoFilled = !isBkId && !isSelect && autoFilledKeys.has(field.key);

    if (isSelect) {
      return (
        <Grid2 key={field.key} size={{ xs: 12, sm: colSize }}>
          <FormControl fullWidth size="small" required={field.required} error={!!error}>
            <InputLabel sx={labelSx}>{field.label}</InputLabel>
            <Select
              value={value}
              onChange={(e) => handleDynamicChange(field.key, e.target.value as string)}
              label={field.label}
              sx={inputSx}
            >
              {(field.options ?? []).map((opt) => (
                <MenuItem key={opt} value={opt} dense sx={inputSx}>
                  {opt}
                </MenuItem>
              ))}
            </Select>
            {error && <FormHelperText>{error}</FormHelperText>}
          </FormControl>
        </Grid2>
      );
    }

    return (
      <Grid2 key={field.key} size={{ xs: 12, sm: colSize }}>
        <TextField
          fullWidth
          size="small"
          required={field.required}
          label={field.label}
          value={value}
          onChange={(e) => handleDynamicChange(field.key, e.target.value)}
          multiline={isTextArea}
          rows={isTextArea ? 3 : undefined}
          error={!!error}
          helperText={error}
          slotProps={{
            inputLabel: { sx: labelSx },
            htmlInput: { style: inputSx },
            input: isBkId && studentFetching
              ? { endAdornment: <InputAdornment position="end"><CircularProgress size={14} /></InputAdornment> }
              : isAutoFilled
                ? {
                    endAdornment: (
                      <InputAdornment position="end">
                        <Tooltip title="Auto-filled from BKID lookup. Edit to override.">
                          <Chip
                            label="Auto-filled"
                            size="small"
                            color="success"
                            variant="outlined"
                            sx={{ height: 18, fontSize: '0.6rem', fontWeight: 600 }}
                          />
                        </Tooltip>
                      </InputAdornment>
                    ),
                  }
                : undefined,
          }}
        />
      </Grid2>
    );
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  const typeName = types.find((t) => t.typeId === form.typeId)?.name;
  const priorityName = priorities.find((p) => p.priorityId === form.priorityId)?.name;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth fullScreen={fullScreen}>
      <DialogTitle>Open New Ticket</DialogTitle>
      <DialogContent dividers>
        <Box display="flex" flexDirection="column" gap={2} mt={1}>
          <Grid2 container spacing={1.5}>

            {/* Title — full width, required */}
            <Grid2 size={{ xs: 12 }}>
              <TextField
                fullWidth
                required
                size="small"
                label="Title"
                value={form.title}
                onChange={(e) => {
                  setForm({ ...form, title: e.target.value });
                  setErrors({ ...errors, title: '' });
                }}
                error={!!errors.title}
                helperText={errors.title}
                slotProps={{
                  inputLabel: { sx: labelSx },
                  htmlInput: { style: inputSx },
                }}
              />
            </Grid2>

            {/* Topic | Sub Topic */}
            <Grid2 size={{ xs: 12, sm: 6 }}>
              <FormControl
                fullWidth
                required
                size="small"
                error={!!errors.topicId}
                disabled={topicsLoading}
              >
                <InputLabel sx={labelSx}>Topic</InputLabel>
                <Select
                  value={form.topicId === 0 ? '' : form.topicId}
                  onChange={(e) => handleTopicChange(Number(e.target.value))}
                  label="Topic"
                  sx={inputSx}
                  startAdornment={
                    topicsLoading ? <CircularProgress size={14} sx={{ mr: 1 }} /> : null
                  }
                >
                  {topics.map((topic) => (
                    <MenuItem key={topic.topicId} value={topic.topicId} dense sx={inputSx}>
                      {topic.name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.topicId && <FormHelperText>{errors.topicId}</FormHelperText>}
              </FormControl>
            </Grid2>

            <Grid2 size={{ xs: 12, sm: 6 }}>
              <FormControl
                fullWidth
                required
                size="small"
                disabled={!form.topicId}
                error={!!errors.subTopicId}
              >
                <InputLabel sx={labelSx}>Sub Topic</InputLabel>
                <Select
                  value={form.subTopicId === 0 ? '' : form.subTopicId}
                  onChange={(e) => handleSubTopicChange(Number(e.target.value))}
                  label="Sub Topic"
                  sx={inputSx}
                >
                  {subTopics.map((subTopic) => (
                    <MenuItem key={subTopic.subTopicId} value={subTopic.subTopicId} dense sx={inputSx}>
                      {subTopic.name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.subTopicId && <FormHelperText>{errors.subTopicId}</FormHelperText>}
              </FormControl>
            </Grid2>

            {/* Type | Priority — editable for admin/RGC, read-only badge for others */}
            <Grid2 size={{ xs: 12, sm: 6 }}>
              {canEditTypePriority ? (
                <FormControl
                  fullWidth
                  required
                  size="small"
                  error={!!errors.typeId}
                  disabled={typesLoading}
                >
                  <InputLabel sx={labelSx}>Type</InputLabel>
                  <Select
                    value={form.typeId === 0 ? '' : form.typeId}
                    onChange={(e) => {
                      setForm({ ...form, typeId: Number(e.target.value) });
                      setErrors({ ...errors, typeId: '' });
                    }}
                    label="Type"
                    sx={inputSx}
                    startAdornment={
                      typesLoading ? <CircularProgress size={14} sx={{ mr: 1 }} /> : null
                    }
                  >
                    {types.map((type) => (
                      <MenuItem key={type.typeId} value={type.typeId} dense sx={inputSx}>
                        {type.name}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.typeId && <FormHelperText>{errors.typeId}</FormHelperText>}
                </FormControl>
              ) : (
                <Box>
                  <Typography sx={{ ...labelSx, color: 'text.secondary', mb: 0.5 }}>Type</Typography>
                  <Chip
                    label={typeName ?? '—'}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.75rem' }}
                  />
                </Box>
              )}
            </Grid2>

            <Grid2 size={{ xs: 12, sm: 6 }}>
              {canEditTypePriority ? (
                <FormControl fullWidth size="small" disabled={prioritiesLoading}>
                  <InputLabel sx={labelSx}>Priority</InputLabel>
                  <Select
                    value={form.priorityId === 0 ? '' : form.priorityId}
                    onChange={(e) => setForm({ ...form, priorityId: Number(e.target.value) })}
                    label="Priority"
                    sx={inputSx}
                    startAdornment={
                      prioritiesLoading ? <CircularProgress size={14} sx={{ mr: 1 }} /> : null
                    }
                  >
                    {priorities.map((p) => (
                      <MenuItem key={p.priorityId} value={p.priorityId} dense sx={inputSx}>
                        {p.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              ) : (
                <Box>
                  <Typography sx={{ ...labelSx, color: 'text.secondary', mb: 0.5 }}>Priority</Typography>
                  <Chip
                    label={priorityName ?? '—'}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.75rem' }}
                  />
                </Box>
              )}
            </Grid2>

            {/* Due Date — optional */}
            <Grid2 size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="Due Date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                slotProps={{
                  inputLabel: { shrink: true, sx: labelSx },
                  htmlInput: { style: inputSx },
                }}
              />
            </Grid2>

            {/* Dynamic context fields — driven by topic + sub-topic selection */}
            {dynamicSchema.length > 0 && (
              <>
                <Grid2 size={{ xs: 12 }}>
                  <Divider>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      Context Information
                    </Typography>
                  </Divider>
                </Grid2>
                {dynamicSchema.map(renderDynamicField)}
              </>
            )}

            {/* Description / Initial Comment — always required */}
            <Grid2 size={{ xs: 12 }}>
              <TextField
                fullWidth
                required
                size="small"
                multiline
                rows={3}
                label="Description / Initial Comment"
                value={form.comment}
                onChange={(e) => {
                  setForm({ ...form, comment: e.target.value });
                  setErrors({ ...errors, comment: '' });
                }}
                error={!!errors.comment}
                helperText={errors.comment}
                slotProps={{
                  inputLabel: { sx: labelSx },
                  htmlInput: { style: inputSx },
                }}
              />
            </Grid2>

          </Grid2>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button size="small" onClick={handleClose}>Cancel</Button>
        <Button size="small" variant="contained" onClick={handleSubmit}>
          Create Ticket
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateTicketDialog;
