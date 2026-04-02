import { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from '@mui/material';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { selectSettingByName } from '../../../../redux/appSettingsSlice';
import { GcDialog } from '../../../../common/util/dialogUtil';

interface RegistrationCutoffDialogProps {
  open: boolean;
  loading: boolean;
  onClose: () => void;
  onApply: (type: string, number: number) => void;
}

const CUTOFF_TYPES = ['Batch', 'Phase'] as const;
const CUTOFF_NUMBERS = [1, 2, 3] as const;

const RegistrationCutoffDialog = ({
  open,
  loading,
  onClose,
  onApply,
}: RegistrationCutoffDialogProps) => {
  const [type, setType] = useState<string>('');
  const [number, setNumber] = useState<number | ''>('');

  const settingName =
    type && number ? `${type.toLowerCase()}-${number}-cutoff-date` : '';
  const cutoffSetting = useSelector(selectSettingByName(settingName));
  const cutoffDateDisplay = cutoffSetting
    ? dayjs(cutoffSetting.settingsValue).format('MM/DD/YYYY')
    : '';

  const canApply = type !== '' && number !== '' && cutoffSetting != null;

  const handleClose = () => {
    if (loading) return;
    setType('');
    setNumber('');
    onClose();
  };

  return (
    <GcDialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle>Registration Cut-off</DialogTitle>

      <DialogContent>
        <Box display="flex" flexDirection="column" gap={2} pt={0.5}>
          <FormControl fullWidth size="small">
            <InputLabel id="cutoff-type-label">Type</InputLabel>
            <Select
              labelId="cutoff-type-label"
              value={type}
              label="Type"
              disabled={loading}
              onChange={(e) => {
                setType(e.target.value);
                setNumber('');
              }}
            >
              {CUTOFF_TYPES.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <InputLabel id="cutoff-number-label">Number</InputLabel>
            <Select
              labelId="cutoff-number-label"
              value={number}
              label="Number"
              disabled={loading || type === ''}
              onChange={(e) => setNumber(e.target.value as number)}
            >
              {CUTOFF_NUMBERS.map((n) => (
                <MenuItem key={n} value={n}>
                  {n}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {cutoffDateDisplay && (
            <Typography variant="body2" color="text.secondary">
              Cutoff date: <strong>{cutoffDateDisplay}</strong>
            </Typography>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={!canApply || loading}
          onClick={() => onApply(type, number as number)}
          startIcon={
            loading ? (
              <CircularProgress size={16} thickness={4} sx={{ color: 'inherit' }} />
            ) : null
          }
        >
          {loading ? 'Applying…' : 'Apply'}
        </Button>
      </DialogActions>
    </GcDialog>
  );
};

export default RegistrationCutoffDialog;
