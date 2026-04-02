import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  IconButton,
  MenuItem,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import SchoolIcon from '@mui/icons-material/School';
import { Center, Region, Team } from '../../../../common/types/types';
import { GcDialog } from '../../../../common/util/dialogUtil';
import { createSingleClass } from '../../../../api/classManagement/classManagementApi';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const LEVELS = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'];

interface FormState {
  department: 'Bal' | 'Balika' | '';
  regionCode: string;
  centerCode: string;
  level: string;
}

const EMPTY_FORM: FormState = {
  department: '',
  regionCode: '',
  centerCode: '',
  level: '',
};

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface CreateClassModalProps {
  open: boolean;
  onClose: () => void;
  regions: Region[];
  centers: Center[];
  onCreated: (team: Team) => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const CreateClassModal: React.FC<CreateClassModalProps> = ({
  open,
  onClose,
  regions,
  centers,
  onCreated,
}) => {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // ── Helpers ──────────────────────────────────────────────────────────────

  const previewName = () => {
    if (!form.department || !form.regionCode || !form.centerCode || !form.level) return null;
    const prefix = form.department === 'Bal' ? 'eGUJ' : 'iGUJ';
    return `${prefix}.${form.regionCode}.${form.centerCode}.${form.level}`;
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.department) next.department = 'Department is required';
    if (!form.regionCode) next.regionCode = 'Region is required';
    if (!form.centerCode) next.centerCode = 'Center is required';
    if (!form.level) next.level = 'Level is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  // ── Handlers ─────────────────────────────────────────────────────────────

  const handleClose = () => {
    if (submitting) return;
    setForm(EMPTY_FORM);
    setErrors({});
    setApiError(null);
    onClose();
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    setApiError(null);
    try {
      const team: Team = await createSingleClass(
        form.department,
        form.regionCode,
        form.centerCode,
        form.level,
      );
      setForm(EMPTY_FORM);
      setErrors({});
      onCreated(team);
    } catch (e) {
      setApiError(e instanceof Error ? e.message : 'Failed to create class. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const set = <K extends keyof FormState>(key: K) =>
    (value: FormState[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

  // ── Render ────────────────────────────────────────────────────────────────

  const preview = previewName();

  return (
    <GcDialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ m: 0, p: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        <SchoolIcon fontSize="small" color="primary" />
        Create Class
      </DialogTitle>
      <IconButton
        aria-label="close"
        onClick={handleClose}
        disabled={submitting}
        sx={(theme) => ({
          position: 'absolute',
          right: 8,
          top: 8,
          color: theme.palette.grey[500],
        })}
      >
        <CloseIcon />
      </IconButton>

      <DialogContent dividers>
        {apiError && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setApiError(null)}>
            {apiError}
          </Alert>
        )}

        {/* Department */}
        <FormControl error={!!errors.department} sx={{ mb: 2 }} fullWidth>
          <FormLabel>Department *</FormLabel>
          <RadioGroup
            row
            value={form.department}
            onChange={(e) => set('department')(e.target.value as 'Bal' | 'Balika')}
          >
            <FormControlLabel value="Bal" control={<Radio />} label="Bal" />
            <FormControlLabel value="Balika" control={<Radio />} label="Balika" />
          </RadioGroup>
          {errors.department && <FormHelperText>{errors.department}</FormHelperText>}
        </FormControl>

        {/* Region */}
        <TextField
          select
          fullWidth
          label="Region *"
          value={form.regionCode}
          onChange={(e) => set('regionCode')(e.target.value)}
          error={!!errors.regionCode}
          helperText={errors.regionCode}
          sx={{ mb: 2 }}
          disabled={submitting}
        >
          {regions.map((r) => (
            <MenuItem key={r.regionId} value={r.code}>
              {r.regionName} ({r.code})
            </MenuItem>
          ))}
        </TextField>

        {/* Center */}
        <TextField
          select
          fullWidth
          label="Center *"
          value={form.centerCode}
          onChange={(e) => set('centerCode')(e.target.value)}
          error={!!errors.centerCode}
          helperText={errors.centerCode}
          sx={{ mb: 2 }}
          disabled={submitting}
        >
          {centers.map((c) => (
            <MenuItem key={c.centerId ?? c.centerName} value={c.code ?? ''}>
              {c.centerName} {c.code ? `(${c.code})` : ''}
            </MenuItem>
          ))}
        </TextField>

        {/* Level */}
        <TextField
          select
          fullWidth
          label="Level *"
          value={form.level}
          onChange={(e) => set('level')(e.target.value)}
          error={!!errors.level}
          helperText={errors.level}
          sx={{ mb: 2 }}
          disabled={submitting}
        >
          {LEVELS.map((l) => (
            <MenuItem key={l} value={l}>
              {l}
            </MenuItem>
          ))}
        </TextField>

        {/* Preview */}
        {preview && (
          <Box
            sx={{
              p: 1.5,
              borderRadius: 1,
              bgcolor: 'primary.50',
              border: '1px solid',
              borderColor: 'primary.light',
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Class name preview
            </Typography>
            <Typography variant="body1" fontWeight={600} color="primary.main" fontFamily="monospace">
              {preview}
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ pr: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={submitting}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? 'Creating…' : 'Create Class'}
        </Button>
      </DialogActions>
    </GcDialog>
  );
};

export default CreateClassModal;
