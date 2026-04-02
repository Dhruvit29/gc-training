import {
  Autocomplete,
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import { MRT_Row } from 'material-react-table';
import { BkRole, Center, Cluster, Karyakar, Region, UserDetails } from '../../../../common/types/types';
import RoleCheckboxes from './RoleCheckboxes';

interface BaseFormProps {
  selectedRegion: string;
  selectedCenter: string;
  selectedCluster: string;
  selectedRoles: string[];
  setSelectedRoles: (roles: string[]) => void;
  handleRegionChange: (e: SelectChangeEvent<string>) => void;
  handleCenterChange: (e: SelectChangeEvent<string>) => void;
  handleClusterChange: (e: SelectChangeEvent<string>) => void;
  isCGC: (roles: string[]) => boolean;
  availableRoles: BkRole[];
  regions: Region[];
  centers: Center[];
  clusters: Cluster[];
}

interface CreateFormProps extends BaseFormProps {
  mode: 'create';
  selectedMail: string;
  availableUsers: UserDetails[];
  handleUserSelect: (_e: unknown, value: UserDetails | null) => void;
}

interface EditFormProps extends BaseFormProps {
  mode: 'edit';
  editRow: MRT_Row<Karyakar>;
}

type KaryakarFormContentProps = CreateFormProps | EditFormProps;

const KaryakarFormContent = (props: KaryakarFormContentProps) => {
  const {
    selectedRegion,
    selectedCenter,
    selectedCluster,
    selectedRoles,
    setSelectedRoles,
    handleRegionChange,
    handleCenterChange,
    handleClusterChange,
    isCGC,
    availableRoles,
    regions,
    centers,
    clusters,
  } = props;

  const filteredClusters = clusters.filter((c) => c.region === selectedRegion);
  const clusterOptions = Array.from(
    new Set(filteredClusters.map((c) => c.clusterName))
  );

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <Stack
        sx={{
          width: '100%',
          minWidth: { xs: '300px', sm: '360px', md: '420px' },
          gap: '0.75rem',
        }}
      >
        {/* ── Create mode: user picker ── */}
        {props.mode === 'create' && (
          <>
            <FormControl variant="standard" size="small">
              <Autocomplete
                options={props.availableUsers}
                autoHighlight
                size="small"
                getOptionLabel={(option) => option.displayName}
                isOptionEqualToValue={(opt, val) => opt.userId === val.userId}
                filterOptions={(options, { inputValue }) => {
                  const q = inputValue.trim().toLowerCase();
                  if (!q) return options;
                  return options
                    .map((opt) => {
                      const name = opt.displayName.toLowerCase();
                      const bk = opt.bkId?.toLowerCase() || '';
                      const score =
                        (name.startsWith(q) ? 100 : 0) +
                        (bk.startsWith(q) ? 90 : 0) +
                        (name.includes(q) ? 50 : 0) +
                        (bk.includes(q) ? 40 : 0);
                      return { opt, score };
                    })
                    .filter((x) => x.score > 0)
                    .sort((a, b) => b.score - a.score)
                    .map((x) => x.opt);
                }}
                slotProps={{ listbox: { style: { maxHeight: 300 } } }}
                onChange={(e, value) => props.handleUserSelect(e, value)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="standard"
                    label="Name / BK Id"
                    size="small"
                  />
                )}
                renderOption={(optProps, option) => {
                  const { key, ...rest } = optProps;
                  return (
                    <Box
                      key={key}
                      component="li"
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        py: 0.75,
                        px: 1.5,
                        '& > svg': { mr: 1.5, flexShrink: 0 },
                      }}
                      {...rest}
                    >
                      <PersonIcon fontSize="small" />
                      <Box>
                        <Typography variant="body2" fontWeight={500}>
                          {option.displayName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {option.bkId} – {option.centerName}, {option.regionName}
                        </Typography>
                      </Box>
                    </Box>
                  );
                }}
              />
            </FormControl>
            <TextField
              variant="standard"
              value={props.selectedMail}
              label="Email"
              name="mail"
              type="text"
              disabled
              size="small"
            />
          </>
        )}

        {/* ── Edit mode: locked identity fields ── */}
        {props.mode === 'edit' && (
          <>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                variant="standard"
                value={props.editRow.getValue('displayName')}
                label="Name"
                name="displayName"
                type="text"
                disabled
                size="small"
                sx={{ flex: 2 }}
              />
              <TextField
                variant="standard"
                value={props.editRow.getValue('userId')}
                label="User Id"
                name="userId"
                type="number"
                disabled
                size="small"
                sx={{ flex: 1 }}
              />
            </Box>
            <TextField
              variant="standard"
              value={
                props.editRow.getValue('mail') ??
                props.editRow.original.bapsMail ??
                ''
              }
              label="Email"
              name="mail"
              type="text"
              disabled
              size="small"
            />
          </>
        )}

        {/* ── Shared: region + center ── */}
        <Box sx={{ display: 'flex', gap: 1 }}>
          <FormControl variant="standard" size="small" sx={{ flex: 1 }}>
            <InputLabel>Region</InputLabel>
            <Select
              name="regionName"
              value={selectedRegion}
              label="Region"
              onChange={handleRegionChange}
            >
              {regions.map((r) => (
                <MenuItem key={r.regionName} value={r.regionName}>
                  {r.regionName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl variant="standard" size="small" sx={{ flex: 1 }}>
            <InputLabel>Center</InputLabel>
            <Select
              name="centerName"
              label="Center"
              value={selectedCenter}
              onChange={handleCenterChange}
            >
              {centers.map((c) => (
                <MenuItem key={c.centerName} value={c.centerName}>
                  {c.centerName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* ── Shared: cluster (CGC only) ── */}
        {isCGC(selectedRoles) && selectedRegion && (
          <FormControl variant="standard" size="small">
            <InputLabel>Cluster</InputLabel>
            <Select
              name="clusterName"
              label="Cluster"
              value={selectedCluster}
              onChange={handleClusterChange}
            >
              {clusterOptions.map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {/* ── Shared: roles ── */}
        <RoleCheckboxes
          availableRoles={availableRoles}
          selectedRoles={selectedRoles}
          onChange={setSelectedRoles}
        />
      </Stack>
    </form>
  );
};

export default KaryakarFormContent;
