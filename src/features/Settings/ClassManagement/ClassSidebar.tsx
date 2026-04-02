import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  IconButton,
  ListSubheader,
  Paper,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Add as AddIcon, FileDownload as FileDownloadIcon } from '@mui/icons-material';
import { Region, Team } from '../../../common/types/types';
import { getRegionColorForGroup, getRegionNameForTeam } from './util/classUtil';

export interface ClassSidebarProps {
  classes: Team[];
  regions: Region[];
  selectedValue: Team | null;
  searchValue: string;
  regionColorMap: Record<string, string>;
  onSelectClassChange: (
    event: React.SyntheticEvent,
    newValue: Team | null,
    reason: string
  ) => void;
  onSearchInputChange: (
    event: React.SyntheticEvent,
    newInputValue: string,
    reason: string
  ) => void;
  onOpenCreateClass: () => void;
  canCreateClass: boolean;
  onExport: () => void;
  exporting: boolean;
}

export const ClassSidebar = ({
  classes,
  regions,
  selectedValue,
  searchValue,
  regionColorMap,
  onSelectClassChange,
  onSearchInputChange,
  onOpenCreateClass,
  canCreateClass,
  onExport,
  exporting,
}: ClassSidebarProps) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Paper
      elevation={3}
      sx={{
        width: { xs: '100%', md: '30%' },
        p: 2,
        display: 'flex',
        flexDirection: 'column',
        ...(isMobile
          ? { overflow: 'visible' }
          : { maxHeight: '69vh', overflow: 'hidden' }),
      }}
    >
      <Box sx={{ flexShrink: 0 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="h6">Classes</Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Tooltip title="Export classes to CSV">
              <span>
                <IconButton size="small" onClick={onExport} disabled={exporting}>
                  {exporting ? (
                    <CircularProgress size={18} />
                  ) : (
                    <FileDownloadIcon fontSize="small" />
                  )}
                </IconButton>
              </span>
            </Tooltip>
            {canCreateClass && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                size="small"
                onClick={onOpenCreateClass}
              >
                Add
              </Button>
            )}
          </Box>
        </Box>
        <Autocomplete
          size="small"
          options={classes}
          getOptionLabel={(option) => option.displayName}
          groupBy={(option) => getRegionNameForTeam(option, regions)}
          {...(isMobile
            ? { disableCloseOnSelect: false }
            : { open: true, disableCloseOnSelect: true })}
          filterSelectedOptions={false}
          slotProps={{
            paper: {
              elevation: isMobile ? 4 : 0,
              sx: {
                mt: 1,
                display: 'flex',
                flexDirection: 'column',
              },
            },
            listbox: {
              sx: {
                flex: 1,
                overflowY: 'auto',
                maxHeight: isMobile ? '40vh' : 'calc(55vh)',
                '& .MuiAutocomplete-groupLabel': {
                  position: 'sticky',
                  top: 0,
                  zIndex: 1,
                  bgcolor: 'background.paper',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  textTransform: 'uppercase',
                  color: 'text.secondary',
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                },
              },
            },
          }}
          renderGroup={(params) => (
            <li key={params.key}>
              <ListSubheader
                component="div"
                disableSticky
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: theme.palette.primary.light,
                  color: theme.palette.primary.dark,
                  textTransform: 'uppercase',
                  fontWeight: 600,
                  gap: 1,
                }}
              >
                <Box
                  component="span"
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: getRegionColorForGroup(
                      params.group,
                      regions,
                      regionColorMap
                    ),
                  }}
                />
                {params.group}
              </ListSubheader>
              {params.children}
            </li>
          )}
          value={selectedValue}
          onChange={onSelectClassChange}
          inputValue={searchValue}
          onInputChange={onSearchInputChange}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Search Classes"
              variant="outlined"
              placeholder={isMobile && selectedValue ? selectedValue.displayName : undefined}
            />
          )}
          clearOnEscape
          sx={{ mt: 2 }}
        />
      </Box>
    </Paper>
  );
};

export default ClassSidebar;

