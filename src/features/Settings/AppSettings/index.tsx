import { Box, CircularProgress, Tab, Tabs } from '@mui/material';
import Title from '../../../common/components/Title';
import GcPageContainer from '../../../common/components/GcPageContainer';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectSettingsLoaded } from '../../../redux/appSettingsSlice';
import GeneralSettings from './GeneralSettings';
import GradeSettings from './GradeSettings';
import RegistrationSettings from './RegistrationSettings';
import RoleAccess from './Role Access';
import UsersSettings from './UsersSettings';

const TABS = {
  GENERAL: 0,
  GRADES: 1,
  REGISTRATION: 2,
  ACCESS_ROLE: 3,
  USERS: 4,
} as const;

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
  loading?: boolean;
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, loading, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`full-width-tabpanel-${index}`}
      aria-labelledby={`full-width-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {loading ? (
            <Box display="flex" justifyContent="center" py={4}>
              <CircularProgress size={28} sx={{ color: 'primary.dark' }} />
            </Box>
          ) : children}
        </Box>
      )}
    </div>
  );
};

const a11yProps = (index: number) => {
  return {
    id: `full-width-tab-${index}`,
    'aria-controls': `full-width-tabpanel-${index}`,
  };
};

const Settings = () => {
  const [value, setValue] = useState(0);
  const settingsLoaded = useSelector(selectSettingsLoaded);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  return (
    <>
      <Title titleHeader="Settings" />
      <GcPageContainer sx={{ height: 'calc(100% - 100px)', p: 0, borderRadius: 2 }}>
        <Box sx={(theme) => ({ backgroundColor: 'rgba(0, 50, 98, 0.04)', borderBottom: `1px solid ${theme.palette.primary.dark}1F` })}>
          <Tabs
            value={value}
            onChange={handleChange}
            textColor="inherit"
            aria-label="wrapped label tabs example"
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={(theme) => ({
              minHeight: 48,
              '& .MuiTab-root': {
                minHeight: 48,
                padding: theme.spacing(1, 2),
                fontSize: '0.875rem',
                fontWeight: 500,
                letterSpacing: '0.02em',
                textTransform: 'none',
                color: `${theme.palette.primary.dark}80`,
                transition: 'color 0.2s ease, background-color 0.2s ease',
                '&:hover': { color: theme.palette.primary.dark, backgroundColor: `${theme.palette.primary.dark}0F` },
              },
              '& .Mui-selected': { color: `${theme.palette.primary.dark} !important`, fontWeight: 600 },
              '& .MuiTabs-indicator': { height: 3, borderRadius: '3px 3px 0 0', backgroundColor: theme.palette.primary.dark },
            })}
          >
            <Tab label="General" {...a11yProps(TABS.GENERAL)} />
            <Tab label="Grades" {...a11yProps(TABS.GRADES)} />
            <Tab label="Registration" {...a11yProps(TABS.REGISTRATION)} />
            <Tab label="Access Role" {...a11yProps(TABS.ACCESS_ROLE)} />
            <Tab label="Users" {...a11yProps(TABS.USERS)} />
          </Tabs>
        </Box>
        <TabPanel value={value} index={TABS.GENERAL} loading={!settingsLoaded}>
          <GeneralSettings />
        </TabPanel>
        <TabPanel value={value} index={TABS.GRADES} loading={!settingsLoaded}>
          <GradeSettings />
        </TabPanel>
        <TabPanel value={value} index={TABS.REGISTRATION} loading={!settingsLoaded}>
          <RegistrationSettings />
        </TabPanel>
        <TabPanel value={value} index={TABS.ACCESS_ROLE} loading={!settingsLoaded}>
          <RoleAccess />
        </TabPanel>
        <TabPanel value={value} index={TABS.USERS} loading={!settingsLoaded}>
          <UsersSettings />
        </TabPanel>
      </GcPageContainer>
    </>
  );
};

export default Settings;
