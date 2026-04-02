import { useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  ListSubheader,
  MenuItem,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { UseMutationResult } from '@tanstack/react-query';
import { Cluster, Region } from '../../../../common/types/types';
import theme from '../../../../app/theme';

interface ClusterListPanelProps {
  allClusters: Cluster[];
  selectedCluster: Cluster | null;
  onClusterSelect: (cluster: Cluster | null) => void;
  regions: Region[];
  isMobile: boolean;
  activeTab: number;
  isAdmin: boolean;
  createClusterMutation: UseMutationResult<Cluster, Error, string, unknown>;
  onShowError: (msg: string) => void;
  onShowWarning: (msg: string) => void;
}

const uniqueById = (clusters: Cluster[]): Cluster[] =>
  Object.values(
    clusters.reduce(
      (acc, c) => {
        if (c.clusterId !== undefined && !acc[c.clusterId]) acc[c.clusterId] = c;
        return acc;
      },
      {} as Record<number, Cluster>
    )
  );

const exportClustersToCSV = (clusters: Cluster[]) => {
  if (!clusters.length) return;
  const sorted = [...clusters].sort((a, b) =>
    [a.region, a.clusterName, a.center]
      .join()
      .localeCompare([b.region, b.clusterName, b.center].join())
  );
  const headers = ['Region', 'Cluster', 'Center', 'Vicharan Sant', 'Cluster Address', 'Cluster Lead Name', 'Cluster Lead Phone'];
  const rows = sorted.map((c) => [
    c.region, c.clusterName, c.center,
    c.vicharanSant ?? '', c.clusterAddress ?? '', c.clusterLeadName ?? '', c.clusterLeadPhone ?? '',
  ]);
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `Clusters_${new Date().toISOString().slice(0, 16).replace('T', '_').replace(':', '-')}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
};

const ClusterListPanel = ({
  allClusters,
  selectedCluster,
  onClusterSelect,
  regions,
  isMobile,
  activeTab,
  isAdmin,
  createClusterMutation,
  onShowError,
  onShowWarning,
}: ClusterListPanelProps) => {
  const [clusterSearchValue, setClusterSearchValue] = useState<Cluster | null>(null);
  const [clusterInputValue, setClusterInputValue] = useState('');
  const [clusterFilterText, setClusterFilterText] = useState('');
  const [openAddModal, setOpenAddModal] = useState(false);
  const [newClusterName, setNewClusterName] = useState('');
  const [newClusterRegionId, setNewClusterRegionId] = useState<number | ''>('');

  const filteredClusters = uniqueById(allClusters)
    .filter((c) => !clusterFilterText.trim() || c.clusterName.toLowerCase().includes(clusterFilterText.toLowerCase()))
    .sort((a, b) => {
      const ra = (a.region || '').toLowerCase();
      const rb = (b.region || '').toLowerCase();
      if (ra < rb) return -1;
      if (ra > rb) return 1;
      return a.clusterName.toLowerCase().localeCompare(b.clusterName.toLowerCase());
    });

  const handleAddCluster = async () => {
    const trimmedName = newClusterName.trim();
    if (!trimmedName || !newClusterRegionId) return;

    const region = regions.find((r) => r.regionId === newClusterRegionId);
    const isDuplicate = allClusters.some(
      (c) => c.regionId === region?.regionId && c.clusterName.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (isDuplicate) {
      onShowWarning(`A cluster named "${trimmedName}" already exists in the ${region?.regionName} region.`);
      return;
    }

    try {
      const created = await createClusterMutation.mutateAsync(trimmedName);
      // Auto-select the new cluster after refetch; find it by id
      const newCluster = allClusters.find((c) => c.clusterId === created.clusterId) ?? null;
      if (newCluster) {
        setClusterSearchValue(newCluster);
        setClusterInputValue(newCluster.clusterName);
        onClusterSelect(newCluster);
      }
      setNewClusterName('');
      setNewClusterRegionId('');
      setOpenAddModal(false);
    } catch (error) {
      onShowError(error instanceof Error ? error.message : 'Failed to create cluster. Please try again.');
    }
  };

  return (
    <Paper
      elevation={3}
      sx={{
        width: { xs: '100%', md: '30%' },
        p: 2,
        display: { xs: activeTab === 0 ? 'flex' : 'none', md: 'flex' },
        flexDirection: 'column',
        height: { xs: 'calc(100vh - 248px)', md: 'calc(100vh - 200px)' },
        overflow: 'hidden',
      }}
    >
      <Box sx={{ flexShrink: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6">Clusters</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="contained" startIcon={<AddIcon />} size="small" onClick={() => setOpenAddModal(true)}>
              Add
            </Button>
            {isAdmin && (
              <Tooltip title="Export CSV">
                <IconButton size="small" onClick={() => exportClustersToCSV(allClusters)}>
                  <FileDownloadIcon />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Box>

        <Autocomplete
          size="small"
          options={filteredClusters}
          getOptionLabel={(option) => option.clusterName}
          groupBy={(option) => option.region || 'Other'}
          open={!isMobile || activeTab === 0}
          disableCloseOnSelect
          value={clusterSearchValue}
          onChange={(_, newValue) => {
            setClusterSearchValue(newValue);
            setClusterInputValue(newValue ? newValue.clusterName : '');
            onClusterSelect(newValue);
          }}
          inputValue={clusterInputValue}
          onInputChange={(_, newInputValue, reason) => {
            if (reason === 'input') {
              setClusterInputValue(newInputValue);
              setClusterFilterText(newInputValue);
            } else if (reason === 'clear') {
              setClusterInputValue('');
              setClusterFilterText('');
              setClusterSearchValue(null);
              onClusterSelect(null);
            }
          }}
          slotProps={{
            paper: { elevation: 0, sx: { mt: 1, display: 'flex', flexDirection: 'column' } },
            listbox: {
              sx: {
                flex: 1,
                overflowY: 'auto',
                maxHeight: { xs: 'calc(100vh - 390px)', md: 'calc(100vh - 340px)' },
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
                  color: theme.palette.primary.contrastText,
                  textTransform: 'uppercase',
                  fontWeight: 600,
                  gap: 1,
                }}
              >
                <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: theme.palette.primary.dark }} />
                {params.group}
              </ListSubheader>
              {params.children}
            </li>
          )}
          renderOption={(props, option) => {
            const { key, ...optionProps } = props;
            return (
              <Box key={key} component="li" {...optionProps}>
                {option.clusterName}
              </Box>
            );
          }}
          renderInput={(params) => <TextField {...params} label="Search Clusters" variant="outlined" />}
          clearOnEscape
          sx={{ mt: 2 }}
        />
      </Box>

      <Dialog open={openAddModal} onClose={() => setOpenAddModal(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add New Cluster</DialogTitle>
        <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Cluster Name"
            value={newClusterName}
            onChange={(e) => setNewClusterName(e.target.value)}
            fullWidth
            margin="dense"
          />
          <TextField
            select
            label="Region"
            value={newClusterRegionId}
            onChange={(e) => setNewClusterRegionId(Number(e.target.value))}
            fullWidth
            margin="dense"
          >
            {regions.map((r) => (
              <MenuItem key={r.regionId} value={r.regionId}>{r.regionName}</MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions sx={{ pr: 3 }}>
          <Button onClick={() => setOpenAddModal(false)}>Cancel</Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            disabled={!newClusterName || !newClusterRegionId || createClusterMutation.isPending}
            onClick={handleAddCluster}
          >
            {createClusterMutation.isPending ? 'Adding...' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default ClusterListPanel;
