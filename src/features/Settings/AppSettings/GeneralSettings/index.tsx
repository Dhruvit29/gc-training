import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControl,
  FormHelperText,
  IconButton,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  Snackbar,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useDispatch, useSelector } from 'react-redux';
import useSettingsSnackbar from '../../../../common/hooks/useSettingsSnackbar';
import {
  selectCalendarYears,
  selectGeneralSettings,
  updateSettingValue,
} from '../../../../redux/appSettingsSlice';
import { updateAppSetting } from '../../../../api/settings/appSettingsApi';
import { AppSetting } from '../../../../common/types/types';
import { GcDialog } from '../../../../common/util/dialogUtil';

const LABEL_MAP: Record<string, string> = {
  'previous-year': 'Previous Year',
  'current-year': 'Current Year',
  'next-year': 'Next Year',
  'bkms-karyakar-sync-enabled': 'BKMS Karyakar Sync',
};

const DESCRIPTION_MAP: Record<string, string> = {
  'previous-year': 'The year shown as the previous academic year across the application',
  'current-year': 'The active academic year used for grading and class management',
  'next-year': 'The upcoming academic year for planning and enrolment',
  'bkms-karyakar-sync-enabled': 'Enable syncing karyakar data from BKMS into the application',
};

const isToggleSetting = (setting: AppSetting): boolean =>
  setting.settingsValue === 'Y' || setting.settingsValue === 'N';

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

const GeneralSettings = () => {
  const dispatch = useDispatch();
  const generalSettings = useSelector(selectGeneralSettings);
  const yearSettings = generalSettings.filter((s) => !isToggleSetting(s));
  const toggleSettings = generalSettings.filter(isToggleSetting);
  const calendarYears = useSelector(selectCalendarYears);

  const { snackbar, showSuccess, showError, handleClose } = useSettingsSnackbar();

  // Draft values keyed by settingsId — only set once user changes the select
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [pendingSetting, setPendingSetting] = useState<AppSetting | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const getDraftValue = (setting: AppSetting): string =>
    drafts[setting.settingsId] ?? setting.settingsValue;

  const isDirty = (setting: AppSetting): boolean =>
    drafts[setting.settingsId] !== undefined &&
    drafts[setting.settingsId] !== setting.settingsValue;

  const handleChange = (setting: AppSetting, event: SelectChangeEvent<string>) => {
    setDrafts((prev) => ({ ...prev, [setting.settingsId]: event.target.value }));
  };

  const handleSave = async (setting: AppSetting) => {
    const value = getDraftValue(setting);
    setPendingSetting(null);
    setSavingId(setting.settingsId);
    try {
      await updateAppSetting(setting.settingsId, value);
      dispatch(updateSettingValue({ settingsId: setting.settingsId, settingsValue: value }));
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[setting.settingsId];
        return next;
      });
      showSuccess();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update setting';
      console.error('GeneralSettings save error:', message);
      showError(message);
    } finally {
      setSavingId(null);
    }
  };

  const handleToggle = async (setting: AppSetting) => {
    const newValue = setting.settingsValue === 'Y' ? 'N' : 'Y';
    setTogglingId(setting.settingsId);
    try {
      await updateAppSetting(setting.settingsId, newValue);
      dispatch(updateSettingValue({ settingsId: setting.settingsId, settingsValue: newValue }));
      showSuccess();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update setting';
      console.error('GeneralSettings toggle error:', message);
      showError(message);
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <Stack spacing={3}>
      <Box>
        <SectionHeader title="Year Settings" />
        <Paper variant="outlined" sx={{ borderRadius: 2 }}>
          <List disablePadding>
            {yearSettings.map((setting, index) => {
              const label = LABEL_MAP[setting.settingsName] ?? setting.settingsName;
              const draftValue = getDraftValue(setting);
              const isSaving = savingId === setting.settingsId;
              const canSave = isDirty(setting) && !isSaving;

              return (
                <Box key={setting.settingsId}>
                  {index > 0 && <Divider />}
                  <ListItem sx={{ flexDirection: 'column', alignItems: 'stretch', py: 2 }}>
                    <ListItemText
                      primary={label}
                      secondary={DESCRIPTION_MAP[setting.settingsName]}
                      slotProps={{
                        primary: { style: { fontWeight: 500, fontSize: '0.875rem' } },
                        secondary: { style: { fontSize: '0.75rem', marginTop: 2 } },
                      }}
                      sx={{ mb: 1 }}
                    />
                    <Stack direction="row" spacing={1} alignItems="flex-start">
                      <FormControl size="small" sx={{ minWidth: 150 }}>
                        <Select
                          value={draftValue}
                          onChange={(e) => handleChange(setting, e)}
                          disabled={isSaving}
                          slotProps={{ input: { 'aria-label': label } }}
                        >
                          {calendarYears.map((year) => (
                            <MenuItem key={year.yearId} value={String(year.yearId)}>
                              {year.calendarYear}
                            </MenuItem>
                          ))}
                        </Select>
                        {!calendarYears.some((y) => String(y.yearId) === draftValue) && (
                          <FormHelperText error>Unknown year ID: {draftValue}</FormHelperText>
                        )}
                      </FormControl>
                      <Button
                        variant="contained"
                        size="small"
                        disabled={!canSave}
                        onClick={() => setPendingSetting(setting)}
                        sx={{ mt: 0.25 }}
                        startIcon={
                          isSaving ? (
                            <CircularProgress size={14} thickness={4} sx={{ color: 'inherit' }} />
                          ) : null
                        }
                      >
                        {isSaving ? 'Saving…' : 'Save'}
                      </Button>
                    </Stack>
                  </ListItem>
                </Box>
              );
            })}
          </List>
        </Paper>
      </Box>

      {toggleSettings.length > 0 && (
        <Box>
          <SectionHeader title="Features" />
          <Paper variant="outlined" sx={{ borderRadius: 2 }}>
            <List disablePadding>
              {toggleSettings.map((setting, index) => {
                const label = LABEL_MAP[setting.settingsName] ?? setting.settingsName;
                const isUpdating = togglingId === setting.settingsId;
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
                            slotProps={{ input: { 'aria-label': label } }}
                          />
                        )
                      }
                      sx={{ py: 1.5, pr: 9 }}
                    >
                      <ListItemText
                        primary={label}
                        secondary={DESCRIPTION_MAP[setting.settingsName] || undefined}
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
      )}

      <GcDialog
        open={pendingSetting !== null}
        onClose={() => setPendingSetting(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          Confirm Year Change
          <IconButton
            aria-label="close"
            onClick={() => setPendingSetting(null)}
            sx={(theme) => ({
              position: 'absolute',
              right: 8,
              top: 8,
              color: theme.palette.grey[500],
            })}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Changing the current year affects the entire application for all users. Are you sure?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPendingSetting(null)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => pendingSetting && handleSave(pendingSetting)}
          >
            Confirm
          </Button>
        </DialogActions>
      </GcDialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleClose} severity={snackbar.severity} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Stack>
  );
};

export default GeneralSettings;
