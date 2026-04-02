import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import { useSnackbar } from '../../../../common/components/SnackbarProvider';
import GeneratePdf from '@mui/icons-material/NoteAdd';
import PopulateIcon from '@mui/icons-material/KeyboardDoubleArrowDown';
import {
  generateGradingPdfs,
  populateResultsFromGradingData,
} from '../../../../api/reports/gradingApi';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectGradingSettings,
  updateSettingValue,
} from '../../../../redux/appSettingsSlice';
import { updateAppSetting } from '../../../../api/settings/appSettingsApi';
import { AppSetting } from '../../../../common/types/types';

interface GradingSwitchConfig {
  settingsName: string;
  label: string;
  description: string;
}

interface ActionConfig {
  label: string;
  description: string;
  buttonLabel: string;
  icon: React.ReactNode;
  handler: () => Promise<void>;
}

const GRADING_SWITCHES: GradingSwitchConfig[] = [
  {
    settingsName: 'enable-midterm-pdf',
    label: 'Enable Midterm PDFs',
    description: 'Allow fall-term report cards to be downloaded as PDF',
  },
  {
    settingsName: 'enable-final-pdf',
    label: 'Enable Final PDFs',
    description: 'Allow final report cards to be downloaded as PDF',
  },
  {
    settingsName: 'enable-certificate',
    label: 'Enable Certificates',
    description: 'Allow passing students (≥60%) to download their certificate',
  },
];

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

const GradeSettings = () => {
  const dispatch = useDispatch();
  const gradingSettings = useSelector(selectGradingSettings);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const { showSnackbar } = useSnackbar();

  const handleToggle = async (setting: AppSetting) => {
    const newValue = setting.settingsValue === 'Y' ? 'N' : 'Y';
    setUpdatingId(setting.settingsId);
    try {
      await updateAppSetting(setting.settingsId, newValue);
      dispatch(
        updateSettingValue({ settingsId: setting.settingsId, settingsValue: newValue })
      );
      showSnackbar('Setting updated.', 'success');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update setting';
      console.error('GradeSettings toggle error:', message);
      showSnackbar(message, 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const ACTIONS: ActionConfig[] = [
    {
      label: 'Generate Grade PDFs',
      description: 'Batch-generate PDF reports for all classes in the current year',
      buttonLabel: 'Generate',
      icon: <GeneratePdf />,
      handler: generateGradingPdfs,
    },
    {
      label: 'Backup Results',
      description: 'Populate the results table from current grading data',
      buttonLabel: 'Backup',
      icon: <PopulateIcon />,
      handler: populateResultsFromGradingData,
    },
  ];

  return (
    <Stack spacing={3}>
      <Box>
        <SectionHeader title="Features" />
        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <List disablePadding>
            {GRADING_SWITCHES.map(({ settingsName, label, description }, index) => {
              const setting = gradingSettings.find((s) => s.settingsName === settingsName);
              const isUpdating = !!setting && updatingId === setting.settingsId;

              return (
                <Box key={settingsName}>
                  {index > 0 && <Divider />}
                  <ListItem
                    secondaryAction={
                      isUpdating ? (
                        <CircularProgress size={20} thickness={4} sx={{ color: 'primary.dark' }} />
                      ) : (
                        <Switch
                          edge="end"
                          color="secondary"
                          checked={setting?.settingsValue === 'Y'}
                          disabled={!setting}
                          onChange={() => setting && handleToggle(setting)}
                          slotProps={{ input: { 'aria-label': label } }}
                        />
                      )
                    }
                    sx={{ py: 1.5, pr: 9 }}
                  >
                    <ListItemText
                      primary={label}
                      secondary={description}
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
        </Card>
        <Typography variant="caption" sx={{ display: 'block', mt: 1, color: 'text.secondary' }}>
          Changes take effect immediately for all users.
        </Typography>
      </Box>

      <Box>
        <SectionHeader title="Actions" />
        <Card variant="outlined" sx={{ borderRadius: 2 }}>
          <List disablePadding>
            {ACTIONS.map(({ label, description, buttonLabel, icon, handler }, index) => (
              <Box key={label}>
                {index > 0 && <Divider />}
                <ListItem
                  secondaryAction={
                    <Button
                      variant="contained"
                      size="small"
                      endIcon={icon}
                      onClick={handler}
                      sx={{ whiteSpace: 'nowrap' }}
                    >
                      {buttonLabel}
                    </Button>
                  }
                  sx={{ py: 1.5, pr: 16 }}
                >
                  <ListItemText
                    primary={label}
                    secondary={description}
                    slotProps={{
                      primary: { style: { fontWeight: 500, fontSize: '0.875rem' } },
                      secondary: { style: { fontSize: '0.75rem', marginTop: 2 } },
                    }}
                  />
                </ListItem>
              </Box>
            ))}
          </List>
        </Card>
      </Box>
    </Stack>
  );
};

export default GradeSettings;
