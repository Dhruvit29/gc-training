import React, { useState } from 'react';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import GcTooltip from '../../Tooltip';
import { useSelector } from 'react-redux';
import { getUserProfile } from '../../../../redux/userSlice';

interface DialogBoxProps {
  onClose: () => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  dir?: string;
  index: number;
  value: number;
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`full-width-tabpanel-${index}`}
      aria-labelledby={`full-width-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
};

const a11yProps = (index: number) => {
  return {
    id: `full-width-tab-${index}`,
    'aria-controls': `full-width-tabpanel-${index}`,
  };
};

const ProfileModal: React.FC<DialogBoxProps> = ({ onClose }) => {
  const userProfile = useSelector(getUserProfile) || {};
  const [tabIndex, setTabIndex] = useState(0);
  const [search, setSearch] = useState('');

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabIndex(newValue);
    setSearch('');
  };

  const tabs = [
    {
      label: 'Role',
      headers: ['Role'],
      rows: userProfile?.roles.map((r: string) => [r]) || [],
    },
    {
      label: 'Regions',
      headers: ['Code', 'Region Name'],
      rows:
        userProfile?.userRegions.map((r: any) => [r.code, r.regionName]) || [],
    },
    {
      label: 'Centers',
      headers: ['Code', 'Center Name', 'Region Name'],
      rows:
        userProfile?.userCenters.map((c: any) => {
          const region = userProfile?.userRegions.find(
            (r: any) => r.regionId === c.regionId
          );
          return [c.code, c.centerName, region?.regionName || 'N/A'];
        }) || [],
    },
    {
      label: 'Teams',
      headers: ['Team Name'],
      rows: userProfile?.userTeams.map((t: any) => [t.displayName]) || [],
    },
  ];

  const currentTab = tabs[tabIndex];
  const filteredRows = currentTab.rows.filter((row: string[]) =>
    row
      .map((cell) => String(cell ?? '').toLowerCase())
      .join(' ')
      .includes(search.toLowerCase())
  );

  return (
    <Dialog
      open={true}
      onClose={onClose}
      disableEscapeKeyDown={true}
      maxWidth="lg"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            height: '80vh',
            width: '80vw',
            display: 'flex',
            flexDirection: 'column',
            margin: 'auto',
            borderRadius: '4px',
          },
        },
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>User Profile</span>
          <div>
            <GcTooltip title="Close">
              <IconButton onClick={onClose}>
                <CloseIcon />
              </IconButton>
            </GcTooltip>
          </div>
        </Box>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ bgcolor: 'background.paper' }}>
          <Tabs
            value={tabIndex}
            onChange={handleTabChange}
            textColor="secondary"
            indicatorColor="secondary"
            variant="scrollable"
            scrollButtons="auto"
          >
            {tabs.map((tab, index) => (
              <Tab
                key={index}
                label={`${tab.label} (${tab.rows.length})`}
                {...a11yProps(index)}
              />
            ))}
          </Tabs>
          {currentTab.rows.length > 10 && (
            <Box
              sx={{
                px: 3,
                pt: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexDirection: { xs: 'column', md: 'row' },
                gap: 1,
              }}
            >
              <TextField
                size="small"
                label="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                fullWidth
              />
              <Typography
                variant="caption"
                sx={{
                  mt: { xs: 1, md: 0 },
                  whiteSpace: 'nowrap',
                  textAlign: { xs: 'left', md: 'right' },
                  minWidth: 150,
                }}
              >
                Showing {filteredRows.length} of {currentTab.rows.length}{' '}
                records
              </Typography>
            </Box>
          )}

          {tabs.map((tab, index) => {
            const tabFilteredRows = tab.rows.filter((row: string[]) =>
              row.join(' ').toLowerCase().includes(search.toLowerCase())
            );

            return (
              <TabPanel key={index} value={tabIndex} index={index}>
                {tabFilteredRows.length === 0 ? (
                  <Typography variant="body2" sx={{ p: 1 }}>
                    No matching records.
                  </Typography>
                ) : (
                  <Box
                    sx={{
                      maxHeight: '50vh',
                      overflowY: 'auto',
                      overflowX: 'auto',
                    }}
                  >
                    <Box
                      component="table"
                      sx={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        '& th, & td': {
                          p: 1.5,
                          borderBottom: (t) => `1px solid ${t.palette.divider}`,
                          textAlign: 'left',
                        },
                        '& thead th': {
                          position: 'sticky',
                          top: 0,
                          backgroundColor: 'grey.300',
                          zIndex: 1,
                        },
                        '& th': {
                          backgroundColor: 'grey.300',
                          color: 'text.primary',
                          fontWeight: 700,
                          fontSize: 'subtitle1.fontSize',
                        },
                        '& tr:last-child td': {
                          borderBottom: 'none',
                        },
                        '& tbody tr:nth-of-type(even)': {
                          backgroundColor: 'action.hover',
                        },
                      }}
                    >
                      <thead>
                        <tr>
                          {tab.headers.map((header: string, idx: number) => (
                            <th key={header + idx}>{header}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {tabFilteredRows.map(
                          (row: string[], rowIdx: number) => (
                            <tr key={row.join('-')}>
                              {row.map((col, colIdx) => (
                                <td key={colIdx}>{col}</td>
                              ))}
                            </tr>
                          )
                        )}
                      </tbody>
                    </Box>
                  </Box>
                )}
              </TabPanel>
            );
          })}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileModal;
