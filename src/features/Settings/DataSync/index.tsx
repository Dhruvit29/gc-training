import { useState } from 'react';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Grid2,
  IconButton,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { Sync, CloudSync, SyncDisabled } from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { Region } from '../../../common/types/types';
import { syncBkmsKaryakars, syncBkmsRegistrations } from '../../../api/bkms/bkms';
import { getRegions } from '../../../redux/userSlice';
import { selectSettingByName } from '../../../redux/appSettingsSlice';
import Title from '../../../common/components/Title';
import BkmsSyncDialog from './BkmsSyncDialog';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SelectOption {
  label: string;
  value: string;
}

interface SyncActionConfig {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
  disabledReason: string;
  requiresDeptRegion: boolean;
  dialogTitle: string;
}

type SnackbarSeverity = 'success' | 'error' | 'info';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const DEPARTMENT_OPTIONS: SelectOption[] = [
  { label: 'Bal',    value: 'Bal'    },
  { label: 'Balika', value: 'Balika' },
];

const EMPTY_OPTION: SelectOption = { label: '', value: '' };

// ---------------------------------------------------------------------------
// DataSync
// ---------------------------------------------------------------------------

const DataSync = () => {
  const regions: Region[]         = useSelector(getRegions);
  const registrationSyncEnabled   = useSelector(selectSettingByName('bkms-registration-sync-enabled'))?.settingsValue === 'Y';
  const karyakarSyncEnabled       = useSelector(selectSettingByName('bkms-karyakar-sync-enabled'))?.settingsValue === 'Y';

  const [department, setDepartment] = useState<SelectOption>(EMPTY_OPTION);
  const [region,     setRegion]     = useState<SelectOption>(EMPTY_OPTION);

  const [activeDialogId, setActiveDialogId] = useState<string | null>(null);
  const [loadingId,      setLoadingId]      = useState<string | null>(null);

  const [openSnackbar,     setOpenSnackbar]     = useState(false);
  const [snackbarMessage,  setSnackbarMessage]  = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<SnackbarSeverity>('success');

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------

  const showSnackbar = (message: string, severity: SnackbarSeverity = 'success') => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setOpenSnackbar(true);
  };

  const regionOptions: SelectOption[] = regions.map((r) => ({
    label: r.regionName,
    value: r.code,
  }));

  // -------------------------------------------------------------------------
  // Sync action definitions — add new actions here without changing the UI
  // -------------------------------------------------------------------------

  const syncActions: SyncActionConfig[] = [
    {
      id:                 'registrations',
      label:              'Registrations',
      description:        'Sync BKMS student registration data for the selected department and region.',
      enabled:            registrationSyncEnabled,
      disabledReason:     'Registration sync is disabled in settings',
      requiresDeptRegion: true,
      dialogTitle:        'Sync BKMS Registrations',
    },
    {
      id:                 'karyakars',
      label:              'Karyakars',
      description:        'Sync BKMS karyakar records.',
      enabled:            karyakarSyncEnabled,
      disabledReason:     'Karyakar sync is disabled in settings',
      requiresDeptRegion: false,
      dialogTitle:        'Sync BKMS Karyakars',
    },
  ];

  // -------------------------------------------------------------------------
  // Handlers
  // -------------------------------------------------------------------------

  const handleSync = async (bkmsId: string, email: string, pwd: string) => {
    if (!activeDialogId) return;
    setLoadingId(activeDialogId);
    try {
      if (activeDialogId === 'registrations') {
        const msg = await syncBkmsRegistrations(
          department.value,
          region.value,
          parseInt(bkmsId, 10),
          email,
          pwd,
        );
        showSnackbar(msg, 'success');
      } else if (activeDialogId === 'karyakars') {
        const msg = await syncBkmsKaryakars(parseInt(bkmsId, 10), email, pwd);
        showSnackbar(msg, 'success');
      }
      setActiveDialogId(null);
    } catch {
      showSnackbar('Sync failed. Please check your credentials and try again.', 'error');
    } finally {
      setLoadingId(null);
    }
  };

  const getSyncDisabledReason = (action: SyncActionConfig): string => {
    if (!action.enabled) return action.disabledReason;
    if (action.requiresDeptRegion && !(department.value && region.value)) {
      return 'Select a department and region first';
    }
    return '';
  };

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  const activeAction = syncActions.find((a) => a.id === activeDialogId) ?? null;

  return (
    <>
      <Title titleHeader="Data Sync" />

      <Box sx={{ p: 2, m: 1, borderRadius: 2, boxShadow: 3, bgcolor: 'background.paper' }}>

        {/* Filters — compact inline row */}
        <Stack direction="row" spacing={2} sx={{ maxWidth: 480 }}>
          <Autocomplete
            size="small"
            options={DEPARTMENT_OPTIONS}
            value={department}
            onChange={(_e, val) => setDepartment(val ?? EMPTY_OPTION)}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            renderInput={(params) => <TextField {...params} label="Department" />}
            sx={{ width: 180 }}
          />
          <Autocomplete
            size="small"
            options={regionOptions}
            value={region}
            onChange={(_e, val) => setRegion(val ?? EMPTY_OPTION)}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            renderInput={(params) => <TextField {...params} label="Region" />}
            sx={{ width: 240 }}
          />
        </Stack>

        {/* Section heading */}
        <Divider sx={{ my: 3 }} />
        <Typography variant="subtitle1" fontWeight={600} mb={2}>
          BKMS Sync
        </Typography>

        {/* Sync action cards */}
        <Grid2 container spacing={2}>
          {syncActions.map((action) => {
            const disabledReason = getSyncDisabledReason(action);
            const isDisabled     = disabledReason !== '';
            const isLoading      = loadingId === action.id;

            return (
              <Grid2 key={action.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2.5,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 2,
                    transition: 'box-shadow 0.2s, border-color 0.2s',
                    '&:hover': {
                      borderColor: 'primary.light',
                      boxShadow: 2,
                    },
                  }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center" mb={1}>
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: action.enabled ? 'primary.main' : 'action.disabledBackground',
                        color: action.enabled ? 'primary.contrastText' : 'text.disabled',
                        flexShrink: 0,
                      }}
                    >
                      {action.enabled ? <CloudSync fontSize="small" /> : <SyncDisabled fontSize="small" />}
                    </Box>
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Typography variant="subtitle2" fontWeight={600} noWrap>
                        {action.label}
                      </Typography>
                    </Box>
                    <Chip
                      size="small"
                      label={action.enabled ? 'Enabled' : 'Disabled'}
                      color={action.enabled ? 'success' : 'default'}
                      sx={{ flexShrink: 0 }}
                    />
                  </Stack>

                  <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1, mb: 2 }}>
                    {action.description}
                  </Typography>

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Tooltip title={disabledReason} arrow disableHoverListener={!isDisabled}>
                      <span>
                        <Button
                          variant="contained"
                          size="small"
                          endIcon={isLoading ? <CircularProgress size={14} color="inherit" /> : <Sync />}
                          disabled={isDisabled || isLoading}
                          onClick={() => setActiveDialogId(action.id)}
                        >
                          {isLoading ? 'Syncing…' : 'Sync'}
                        </Button>
                      </span>
                    </Tooltip>
                  </Box>
                </Paper>
              </Grid2>
            );
          })}
        </Grid2>
      </Box>

      {/* Credential dialog — rendered once, driven by activeAction */}
      {activeAction && (
        <BkmsSyncDialog
          open
          title={activeAction.dialogTitle}
          loading={loadingId === activeAction.id}
          onClose={() => setActiveDialogId(null)}
          onSync={handleSync}
        />
      )}

      {/* Feedback snackbar */}
      <Snackbar
        open={openSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        autoHideDuration={8000}
        onClose={() => setOpenSnackbar(false)}
      >
        <Alert
          onClose={() => setOpenSnackbar(false)}
          severity={snackbarSeverity}
          sx={{ width: '100%', whiteSpace: 'pre-line' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default DataSync;
