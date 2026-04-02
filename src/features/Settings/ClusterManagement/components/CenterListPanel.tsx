import { useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { UseMutationResult } from '@tanstack/react-query';
import { Center, Cluster, Region } from '../../../../common/types/types';
import GcEmptyState from '../../../../common/components/GcEmptyState';

interface CenterListPanelProps {
  allCenters: Center[];
  allClusters: Cluster[];
  regions: Region[];
  activeTab: number;
  createCenterMutation: UseMutationResult<unknown, Error, { name: string; code: string; regionId: number }, unknown>;
  onShowError: (msg: string) => void;
}

const CenterListPanel = ({
  allCenters,
  allClusters,
  regions,
  activeTab,
  createCenterMutation,
  onShowError,
}: CenterListPanelProps) => {
  const [isAddCenterOpen, setIsAddCenterOpen] = useState(false);
  const [newCenterName, setNewCenterName] = useState('');
  const [newCenterCode, setNewCenterCode] = useState('');
  const [newCenterRegionId, setNewCenterRegionId] = useState<number | ''>('');
  const [centerSearchValue, setCenterSearchValue] = useState<Center | null>(null);
  const [centerSearchInput, setCenterSearchInput] = useState('');
  const [centerFilterText, setCenterFilterText] = useState('');

  const filteredCenters = allCenters.filter(
    (c) => !centerFilterText.trim() || c.centerName.toLowerCase().includes(centerFilterText.toLowerCase())
  );

  const handleAddCenter = async () => {
    if (!newCenterName.trim() || !newCenterCode.trim() || !newCenterRegionId) return;
    try {
      await createCenterMutation.mutateAsync({ name: newCenterName.trim(), code: newCenterCode.trim(), regionId: newCenterRegionId });
      setNewCenterName('');
      setNewCenterCode('');
      setNewCenterRegionId('');
      setIsAddCenterOpen(false);
    } catch (error) {
      onShowError(error instanceof Error ? error.message : 'Failed to create center. Please try again.');
    }
  };

  return (
    <Paper
      elevation={3}
      sx={{
        width: { xs: '100%', md: '30%' },
        p: 2,
        display: { xs: activeTab === 2 ? 'flex' : 'none', md: 'flex' },
        flexDirection: 'column',
        height: { xs: 'calc(100vh - 248px)', md: 'calc(100vh - 200px)' },
        overflow: 'hidden',
      }}
    >
      <Box sx={{ flexShrink: 0 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Centers</Typography>
          <Button variant="contained" startIcon={<AddIcon />} size="small" onClick={() => setIsAddCenterOpen(true)}>
            Add
          </Button>
        </Box>
        <Autocomplete
          size="small"
          options={allCenters}
          getOptionLabel={(option) => option.centerName}
          value={centerSearchValue}
          onChange={(_, newValue) => {
            setCenterSearchValue(newValue);
            setCenterSearchInput(newValue ? newValue.centerName : '');
          }}
          inputValue={centerSearchInput}
          onInputChange={(_, newInputValue, reason) => {
            if (reason === 'input') {
              setCenterSearchInput(newInputValue);
              setCenterFilterText(newInputValue);
            } else if (reason === 'clear') {
              setCenterSearchInput('');
              setCenterFilterText('');
              setCenterSearchValue(null);
            }
          }}
          disableClearable={false}
          clearOnEscape
          sx={{ mt: 2 }}
          renderInput={(params) => <TextField {...params} label="Search Centers" variant="outlined" />}
        />
      </Box>

      <Box sx={{ overflowY: 'auto', flexGrow: 1 }}>
        <List>
          {filteredCenters.map((center) => {
            const clusterNames =
              allClusters
                .filter((c) => c.centerId === center.centerId)
                .map((c) => c.clusterName)
                .join(', ') || 'N/A';
            return (
              <ListItem key={center.centerId}>
                <ListItemText primary={`${center.centerName} (${center.code})`} secondary={`Cluster: ${clusterNames}`} />
              </ListItem>
            );
          })}
          {filteredCenters.length === 0 && (
            <GcEmptyState title="No centers found" />
          )}
        </List>
      </Box>

      <Dialog open={isAddCenterOpen} onClose={() => setIsAddCenterOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add New Center</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField label="Center Name" value={newCenterName} onChange={(e) => setNewCenterName(e.target.value)} fullWidth margin="dense" />
          <TextField
            label="Code"
            value={newCenterCode}
            onChange={(e) => setNewCenterCode(e.target.value)}
            fullWidth
            margin="dense"
            slotProps={{ htmlInput: { maxLength: 5 } }}
          />
          <TextField
            select
            label="Region"
            value={newCenterRegionId}
            onChange={(e) => setNewCenterRegionId(Number(e.target.value))}
            fullWidth
            margin="dense"
          >
            {regions.map((r) => (
              <MenuItem key={r.regionId} value={r.regionId}>{r.regionName}</MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions sx={{ pr: 3 }}>
          <Button onClick={() => setIsAddCenterOpen(false)}>Cancel</Button>
          <Button
            onClick={handleAddCenter}
            variant="contained"
            startIcon={<AddIcon />}
            disabled={!newCenterName.trim() || !newCenterCode.trim() || !newCenterRegionId || createCenterMutation.isPending}
          >
            {createCenterMutation.isPending ? 'Adding...' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default CenterListPanel;
