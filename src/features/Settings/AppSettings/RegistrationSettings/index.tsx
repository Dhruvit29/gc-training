import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  Paper,
  Snackbar,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import { useDispatch, useSelector } from 'react-redux';
import useSettingsSnackbar from '../../../../common/hooks/useSettingsSnackbar';
import {
  selectRegistrationSettings,
  selectSettingByName,
  updateSettingValue,
} from '../../../../redux/appSettingsSlice';
import { updateAppSetting } from '../../../../api/settings/appSettingsApi';
import { applyRegistrationCutoff } from '../../../../api/registration/registration';
import { AppSetting } from '../../../../common/types/types';
import RegistrationCutoffDialog from './RegistrationCutoffDialog';

const LABEL_MAP: Record<string, string> = {
  'bkms-registration-sync-enabled': 'BKMS Registration Sync',
  'registration-start-date': 'Registration Start Date',
  'batch-1-cutoff-date': 'Batch 1 Cutoff Date',
  'batch-2-cutoff-date': 'Batch 2 Cutoff Date',
  'batch-3-cutoff-date': 'Batch 3 Cutoff Date',
  'phase-1-cutoff-date': 'Phase 1 Cutoff Date',
  'phase-2-cutoff-date': 'Phase 2 Cutoff Date',
  'phase-3-cutoff-date': 'Phase 3 Cutoff Date',
};

const DESCRIPTION_MAP: Record<string, string> = {
  'bkms-registration-sync-enabled':
    'Enable syncing student registration data from BKMS into the application',
  'registration-start-date':
    'The date when student registration opens for the upcoming year',
};

const BATCH_CUTOFF_NAMES = [
  'batch-1-cutoff-date',
  'batch-2-cutoff-date',
  'batch-3-cutoff-date',
] as const;

const PHASE_CUTOFF_NAMES = [
  'phase-1-cutoff-date',
  'phase-2-cutoff-date',
  'phase-3-cutoff-date',
] as const;

const isToggleSetting = (setting: AppSetting): boolean =>
  setting.settingsValue === 'Y' || setting.settingsValue === 'N';

const getLabel = (setting: AppSetting): string =>
  LABEL_MAP[setting.settingsName] ?? setting.settingsName;

const getDescription = (setting: AppSetting): string =>
  DESCRIPTION_MAP[setting.settingsName] ?? '';

const SectionHeader = ({ title }: { title: string }) => (
  <Typography
    variant="overline"
    sx={{
      display: 'block',
      mb: 1,
      color: 'primary.dark',
      fontWeight: 600,
      letterSpacing: '0.08em',
      fontSize: '0.7rem',
    }}
  >
    {title}
  </Typography>
);

const RegistrationSettings = () => {
  const dispatch = useDispatch();
  const registrationSettings = useSelector(selectRegistrationSettings);
  const toggleSettings = registrationSettings.filter(isToggleSetting);
  const startDateSetting = useSelector(selectSettingByName('registration-start-date'));
  const registrationSyncEnabled = useSelector(selectSettingByName('bkms-registration-sync-enabled'))?.settingsValue === 'Y';
  const batchCutoffSettings = BATCH_CUTOFF_NAMES
    .map((name) => registrationSettings.find((s) => s.settingsName === name))
    .filter((s): s is AppSetting => s !== undefined);
  const phaseCutoffSettings = PHASE_CUTOFF_NAMES
    .map((name) => registrationSettings.find((s) => s.settingsName === name))
    .filter((s): s is AppSetting => s !== undefined);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [cutoffDialogOpen, setCutoffDialogOpen] = useState(false);
  const [cutoffLoading, setCutoffLoading] = useState(false);
  const { snackbar, showSuccess, showError, handleClose } = useSettingsSnackbar();

  const handleToggle = async (setting: AppSetting) => {
    const newValue = setting.settingsValue === 'Y' ? 'N' : 'Y';
    setUpdatingId(setting.settingsId);
    try {
      await updateAppSetting(setting.settingsId, newValue);
      dispatch(updateSettingValue({ settingsId: setting.settingsId, settingsValue: newValue }));
      showSuccess();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update setting';
      console.error('RegistrationSettings toggle error:', message);
      showError(message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDateChange = async (setting: AppSetting, value: Dayjs | null) => {
    if (!value || !value.isValid()) return;
    const formatted = value.format('YYYY-MM-DD');
    if (formatted === setting.settingsValue) return;
    setUpdatingId(setting.settingsId);
    try {
      await updateAppSetting(setting.settingsId, formatted);
      dispatch(updateSettingValue({ settingsId: setting.settingsId, settingsValue: formatted }));
      showSuccess();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update setting';
      console.error('RegistrationSettings date error:', message);
      showError(message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleApplyCutoff = async (type: string, number: number) => {
    setCutoffLoading(true);
    try {
      const count = await applyRegistrationCutoff(type, number);
      setCutoffDialogOpen(false);
      showSuccess(`${type}-${number} cutoff applied — ${count} registration(s) updated.`);
    } catch {
      showError('Failed to apply cutoff. Please try again.');
    } finally {
      setCutoffLoading(false);
    }
  };

  if (toggleSettings.length === 0 && !startDateSetting) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
        No registration settings configured.
      </Typography>
    );
  }

  return (
    <Stack spacing={3}>
      <Box>
        <SectionHeader title="Features" />
        <Paper variant="outlined" sx={{ borderRadius: 2 }}>
          <List disablePadding>
            {toggleSettings.map((setting, index) => {
              const isUpdating = updatingId === setting.settingsId;
              return (
                <Box key={setting.settingsId}>
                  {index > 0 && <Divider />}
                  <ListItem
                    secondaryAction={
                      isUpdating ? (
                        <CircularProgress size={20} thickness={4} sx={{ color: 'primary.dark' }} />
                      ) : (
                        <Switch
                          edge="end"
                          color="secondary"
                          checked={setting.settingsValue === 'Y'}
                          onChange={() => handleToggle(setting)}
                          slotProps={{ input: { 'aria-label': getLabel(setting) } }}
                        />
                      )
                    }
                    sx={{ py: 1.5, pr: 9 }}
                  >
                    <ListItemText
                      primary={getLabel(setting)}
                      secondary={getDescription(setting) || undefined}
                      slotProps={{
                        primary: { style: { fontWeight: 500, fontSize: '0.875rem' } },
                        secondary: { style: { fontSize: '0.75rem', marginTop: 2 } },
                      }}
                    />
                  </ListItem>
                </Box>
              );
            })}
          </List>
        </Paper>
        <Typography variant="caption" sx={{ display: 'block', mt: 1, color: 'text.secondary' }}>
          Changes take effect immediately for all users.
        </Typography>
      </Box>
      {startDateSetting && (
        <Box>
          <SectionHeader title="Dates" />
          <Paper variant="outlined" sx={{ borderRadius: 2 }}>
            <List disablePadding>
              <ListItem sx={{ flexDirection: 'column', alignItems: 'stretch', py: 2 }}>
                <ListItemText
                  primary={getLabel(startDateSetting)}
                  secondary={getDescription(startDateSetting) || undefined}
                  slotProps={{
                    primary: { style: { fontWeight: 500, fontSize: '0.875rem' } },
                    secondary: { style: { fontSize: '0.75rem', marginTop: 2 } },
                  }}
                  sx={{ mb: 1 }}
                />
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    format="MM/DD/YYYY"
                    value={dayjs(startDateSetting.settingsValue)}
                    onChange={(value) => handleDateChange(startDateSetting, value)}
                    disabled={updatingId === startDateSetting.settingsId}
                    slotProps={{
                      textField: {
                        size: 'small',
                        sx: { maxWidth: 200 },
                        'aria-label': getLabel(startDateSetting),
                      },
                    }}
                  />
                </LocalizationProvider>
              </ListItem>
            </List>
          </Paper>
        </Box>
      )}

      {registrationSyncEnabled && (
        <Box>
          <SectionHeader title="Cutoff Dates" />
          <Paper variant="outlined" sx={{ borderRadius: 2 }}>
            <List disablePadding>
              {batchCutoffSettings.map((setting, index) => (
                <Box key={setting.settingsId}>
                  {index > 0 && <Divider />}
                  <ListItem sx={{ flexDirection: 'column', alignItems: 'stretch', py: 2 }}>
                    <ListItemText
                      primary={getLabel(setting)}
                      slotProps={{
                        primary: { style: { fontWeight: 500, fontSize: '0.875rem' } },
                      }}
                      sx={{ mb: 1 }}
                    />
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        format="MM/DD/YYYY"
                        value={dayjs(setting.settingsValue)}
                        onChange={(value) => handleDateChange(setting, value)}
                        disabled={updatingId === setting.settingsId}
                        slotProps={{
                          textField: {
                            size: 'small',
                            sx: { maxWidth: 200 },
                            'aria-label': getLabel(setting),
                          },
                        }}
                      />
                    </LocalizationProvider>
                  </ListItem>
                </Box>
              ))}
              {phaseCutoffSettings.length > 0 && batchCutoffSettings.length > 0 && <Divider sx={{ my: 1 }} />}
              {phaseCutoffSettings.map((setting, index) => (
                <Box key={setting.settingsId}>
                  {index > 0 && <Divider />}
                  <ListItem sx={{ flexDirection: 'column', alignItems: 'stretch', py: 2 }}>
                    <ListItemText
                      primary={getLabel(setting)}
                      slotProps={{
                        primary: { style: { fontWeight: 500, fontSize: '0.875rem' } },
                      }}
                      sx={{ mb: 1 }}
                    />
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        format="MM/DD/YYYY"
                        value={dayjs(setting.settingsValue)}
                        onChange={(value) => handleDateChange(setting, value)}
                        disabled={updatingId === setting.settingsId}
                        slotProps={{
                          textField: {
                            size: 'small',
                            sx: { maxWidth: 200 },
                            'aria-label': getLabel(setting),
                          },
                        }}
                      />
                    </LocalizationProvider>
                  </ListItem>
                </Box>
              ))}
            </List>
          </Paper>
          <Button
            variant="outlined"
            size="small"
            sx={{ mt: 1.5 }}
            onClick={() => setCutoffDialogOpen(true)}
          >
            Apply Registration Cut-off
          </Button>
          <RegistrationCutoffDialog
            open={cutoffDialogOpen}
            loading={cutoffLoading}
            onClose={() => setCutoffDialogOpen(false)}
            onApply={handleApplyCutoff}
          />
        </Box>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleClose} severity={snackbar.severity} variant="filled" sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Stack>
  );
};

export default RegistrationSettings;
