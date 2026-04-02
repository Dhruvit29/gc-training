import { useEffect, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import SaveIcon from '@mui/icons-material/Save';
import PersonIcon from '@mui/icons-material/Person';
import { UseMutationResult } from '@tanstack/react-query';
import { Center, Cluster, Karyakar } from '../../../../common/types/types';
import theme from '../../../../app/theme';

interface ClusterDetailsPanelProps {
  selectedCluster: Cluster | null;
  allClusters: Cluster[];
  allCenters: Center[];
  karyakars: Karyakar[];
  isAdmin: boolean;
  activeTab: number;
  deleteClusterMutation: UseMutationResult<void, Error, number, unknown>;
  updateClusterMutation: UseMutationResult<unknown, Error, Cluster, unknown>;
  addClusterCenterMutation: UseMutationResult<void, Error, { clusterId: number; centerId: number; regionId: number }, unknown>;
  removeClusterCenterMutation: UseMutationResult<void, Error, { clusterId: number; centerId: number }, unknown>;
  onClusterDelete: () => void;
  onShowError: (msg: string) => void;
  onShowWarning: (msg: string) => void;
}

const getCentersForCluster = (cluster: Cluster, allClusters: Cluster[], allCenters: Center[]) => {
  const centerIds = allClusters
    .filter((c) => c.clusterId === cluster.clusterId)
    .map((c) => c.centerId)
    .filter((id): id is number => id !== null && id !== undefined);

  return allCenters
    .filter((c): c is Center & { centerId: number } => c.centerId !== null && c.centerId !== undefined)
    .filter((c) => centerIds.includes(c.centerId));
};

const ClusterDetailsPanel = ({
  selectedCluster,
  allClusters,
  allCenters,
  karyakars,
  isAdmin,
  activeTab,
  deleteClusterMutation,
  updateClusterMutation,
  addClusterCenterMutation,
  removeClusterCenterMutation,
  onClusterDelete,
  onShowError,
  onShowWarning,
}: ClusterDetailsPanelProps) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<Cluster | null>(null);
  const [clusterToDelete, setClusterToDelete] = useState<Cluster | null>(null);

  const [isAddCenterModalOpen, setIsAddCenterModalOpen] = useState(false);
  const [selectedNewCenter, setSelectedNewCenter] = useState<Center | null>(null);
  const [centerSearchInput, setCenterSearchInput] = useState('');
  const [pendingCenterAssignment, setPendingCenterAssignment] = useState<Cluster | null>(null);
  const [isOverwriteDialogOpen, setIsOverwriteDialogOpen] = useState(false);
  const [reassignBlockedCluster, setReassignBlockedCluster] = useState<{ clusterName: string; centerName: string } | null>(null);
  const [centerToRemove, setCenterToRemove] = useState<{ clusterId: number; clusterName: string; centerId: number; centerName: string } | null>(null);

  useEffect(() => {
    if (isEditModalOpen && selectedCluster) setEditFormData({ ...selectedCluster });
  }, [isEditModalOpen, selectedCluster]);

  const assignedCenters = selectedCluster ? getCentersForCluster(selectedCluster, allClusters, allCenters) : [];

  const handleDeleteClusterClick = (cluster: Cluster) => {
    const centers = getCentersForCluster(cluster, allClusters, allCenters);
    if (centers.length > 0) {
      onShowWarning(`Cannot delete "${cluster.clusterName}" — it has ${centers.length} assigned center${centers.length > 1 ? 's' : ''}. Remove all centers first.`);
      return;
    }
    setClusterToDelete(cluster);
  };

  const handleConfirmDeleteCluster = async () => {
    if (!clusterToDelete) return;
    setClusterToDelete(null);
    try {
      await deleteClusterMutation.mutateAsync(clusterToDelete.clusterId);
      onClusterDelete();
    } catch (error) {
      onShowError(error instanceof Error ? error.message : 'Failed to delete cluster. Please try again.');
    }
  };

  const handleSaveEdit = async () => {
    if (!editFormData) return;
    try {
      await updateClusterMutation.mutateAsync(editFormData);
      setIsEditModalOpen(false);
    } catch (error) {
      onShowError('Error updating cluster. Please try again.');
    }
  };

  const handleAddCenterToCluster = () => {
    if (!selectedCluster || !selectedNewCenter) return;
    const existingAssignment = allClusters.find((c) => c.centerId === selectedNewCenter.centerId);
    if (existingAssignment) {
      const centersInExistingCluster = allClusters.filter((c) => c.clusterId === existingAssignment.clusterId);
      if (centersInExistingCluster.length === 1) {
        setReassignBlockedCluster({ clusterName: existingAssignment.clusterName, centerName: selectedNewCenter.centerName });
        return;
      }
      setPendingCenterAssignment(existingAssignment);
      setIsOverwriteDialogOpen(true);
      return;
    }
    addCenterToCluster();
  };

  const addCenterToCluster = async () => {
    if (!selectedCluster || !selectedNewCenter) return;
    try {
      await addClusterCenterMutation.mutateAsync({
        clusterId: selectedCluster.clusterId,
        centerId: selectedNewCenter.centerId!,
        regionId: selectedNewCenter.regionId!,
      });
    } catch (error) {
      onShowError(error instanceof Error ? error.message : 'Failed to add center to cluster. Please try again.');
    }
    setIsAddCenterModalOpen(false);
    setIsOverwriteDialogOpen(false);
    setPendingCenterAssignment(null);
    setSelectedNewCenter(null);
    setCenterSearchInput('');
  };

  const handleRemoveCenterFromCluster = async (clusterId: number, centerId: number) => {
    try {
      await removeClusterCenterMutation.mutateAsync({ clusterId, centerId });
    } catch (error) {
      onShowError(error instanceof Error ? error.message : 'Failed to remove center from cluster. Please try again.');
    }
  };

  const getUser = (userId: number | undefined | null) => {
    if (userId == null) return undefined;
    return karyakars.find((k) => k.userId === userId);
  };

  return (
    <Paper
      elevation={3}
      sx={{
        width: { xs: '100%', md: '40%' },
        p: 2,
        display: { xs: activeTab === 1 ? 'flex' : 'none', md: 'flex' },
        flexDirection: 'column',
        height: { xs: 'calc(100vh - 248px)', md: 'calc(100vh - 200px)' },
        overflow: 'hidden',
      }}
    >
      {selectedCluster ? (
        <>
          {/* Header */}
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            sx={{
              background: theme.palette.primary.main,
              borderColor: theme.palette.secondary.main,
              border: '1px solid',
              borderRadius: '4px',
              padding: '5px 8px',
              color: theme.palette.secondary.main,
              textShadow: '0.5px 0.5px darkblue',
            }}
          >
            <Typography variant="h6" sx={{ letterSpacing: '0.05em', mb: 0 }}>
              {selectedCluster.clusterName}
            </Typography>
            <Box sx={{ display: 'flex' }}>
              <IconButton size="small" onClick={() => setIsEditModalOpen(true)} color="primary">
                <EditIcon />
              </IconButton>
              {isAdmin && (
                <Tooltip title="Delete cluster">
                  <IconButton size="small" color="error" onClick={() => handleDeleteClusterClick(selectedCluster)}>
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          </Box>

          {/* Details */}
          <Box sx={{ padding: '5px 8px' }}>
            <Typography variant="subtitle1"><strong>Region:</strong> {selectedCluster.region}</Typography>
            <Typography variant="subtitle1"><strong>Cluster address:</strong> {selectedCluster.clusterAddress}</Typography>
            <Typography variant="subtitle1"><strong>Vicharan Sant:</strong> {selectedCluster.vicharanSant}</Typography>
            <Typography variant="subtitle1">
              <strong>Cluster Lead:</strong> {selectedCluster.clusterLeadName} – {selectedCluster.clusterLeadPhone}
            </Typography>
          </Box>

          <Typography variant="subtitle1" mt={2}>Assigned Centers:</Typography>

          {/* Scrollable center list */}
          <Box sx={{ flex: 1, overflowY: 'auto' }}>
            <List>
              {assignedCenters.map((center) => (
                <ListItem
                  key={center.centerId}
                  secondaryAction={
                    <Tooltip title="Remove center">
                      <span>
                        <IconButton
                          size="small"
                          color="error"
                          disabled={assignedCenters.length === 1}
                          onClick={() => {
                            if (selectedCluster.clusterId !== undefined && center.centerId !== undefined) {
                              setCenterToRemove({
                                clusterId: selectedCluster.clusterId,
                                clusterName: selectedCluster.clusterName,
                                centerId: center.centerId,
                                centerName: center.centerName,
                              });
                            }
                          }}
                        >
                          <RemoveCircleOutlineIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  }
                >
                  <ListItemText primary={center.centerName} secondary={`Code: ${center.code}`} />
                </ListItem>
              ))}
              <ListItem style={{ marginTop: 10 }}>
                <Tooltip title="Add Center">
                  <IconButton size="small" color="primary" onClick={() => setIsAddCenterModalOpen(true)}>
                    <AddIcon />
                  </IconButton>
                </Tooltip>
              </ListItem>
            </List>
          </Box>
        </>
      ) : (
        <Typography variant="body1">Select a cluster to see its assigned centers.</Typography>
      )}

      {/* Edit Cluster Dialog */}
      <Dialog open={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Edit Cluster Details</DialogTitle>
        <DialogContent dividers>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField label="Cluster Name" value={editFormData?.clusterName || ''} disabled fullWidth />
            <TextField label="Region" value={editFormData?.region || ''} disabled fullWidth />
            <TextField
              label="Vicharan Sant"
              value={editFormData?.vicharanSant || ''}
              onChange={(e) => setEditFormData((prev) => prev ? { ...prev, vicharanSant: e.target.value } : prev)}
              fullWidth
            />
            <TextField
              label="Cluster Address"
              value={editFormData?.clusterAddress || ''}
              onChange={(e) => setEditFormData((prev) => prev ? { ...prev, clusterAddress: e.target.value } : prev)}
              fullWidth
            />
            <Autocomplete
              value={getUser(editFormData?.clusterLeadId) ?? null}
              options={karyakars}
              autoHighlight
              getOptionLabel={(option) => option.displayName}
              onChange={(_, value) =>
                setEditFormData((prev) =>
                  prev ? { ...prev, clusterLeadId: value?.userId, clusterLeadName: value?.displayName } : prev
                )
              }
              renderInput={(params) => <TextField {...params} variant="outlined" label="Cluster Lead Name" />}
              renderOption={(props, option) => {
                const { key, ...optionProps } = props;
                return (
                  <Box key={key} component="li" sx={{ display: 'flex', alignItems: 'center', py: 1, px: 2, '& > svg': { mr: 2, flexShrink: 0 } }} {...optionProps}>
                    <PersonIcon />
                    <Box>
                      <Typography variant="body1" fontWeight={500}>{option.displayName}</Typography>
                      <Typography variant="body2" color="text.secondary">{option.bkId} – {option.centerName}, {option.regionName}</Typography>
                    </Box>
                  </Box>
                );
              }}
            />
            <TextField
              label="Cluster Lead Phone"
              value={editFormData?.clusterLeadPhone || ''}
              onChange={(e) => setEditFormData((prev) => prev ? { ...prev, clusterLeadPhone: e.target.value } : prev)}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ pr: 3 }}>
          <Button onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
          <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSaveEdit} disabled={updateClusterMutation.isPending}>
            {updateClusterMutation.isPending ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Cluster Confirm */}
      <Dialog open={clusterToDelete !== null} onClose={() => setClusterToDelete(null)}>
        <DialogTitle>Delete Cluster</DialogTitle>
        <DialogContent dividers>
          <DialogContentText>
            Are you sure you want to delete cluster '{clusterToDelete?.clusterName}'? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ pr: 3 }}>
          <Button onClick={() => setClusterToDelete(null)}>Cancel</Button>
          <Button variant="outlined" color="error" onClick={handleConfirmDeleteCluster}>Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Remove Center Confirm */}
      <Dialog open={centerToRemove !== null} onClose={() => setCenterToRemove(null)}>
        <DialogTitle>Confirm</DialogTitle>
        <DialogContent dividers>
          <DialogContentText>
            Are you sure you want to remove '{centerToRemove?.centerName}' from cluster '{centerToRemove?.clusterName}'?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ pr: 3 }}>
          <Button onClick={() => setCenterToRemove(null)}>No</Button>
          <Button
            variant="outlined"
            color="error"
            onClick={async () => {
              if (centerToRemove) {
                const c = centerToRemove;
                setCenterToRemove(null);
                await handleRemoveCenterFromCluster(c.clusterId, c.centerId);
              }
            }}
          >
            Yes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign Center Dialog */}
      <Dialog open={isAddCenterModalOpen} onClose={() => setIsAddCenterModalOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Assign a Center</DialogTitle>
        <DialogContent dividers>
          <Autocomplete
            options={allCenters
              .filter((center) => {
                if (center.centerId === null || center.centerId === undefined) return false;
                return !assignedCenters.map((c) => c.centerId).includes(center.centerId);
              })
              .filter((center) => center.centerName.toLowerCase().includes(centerSearchInput.toLowerCase()))}
            getOptionLabel={(option) => `${option.centerName} (${option.code})`}
            value={selectedNewCenter}
            onChange={(_, newValue) => setSelectedNewCenter(newValue)}
            inputValue={centerSearchInput}
            onInputChange={(_, newInput) => setCenterSearchInput(newInput)}
            renderInput={(params) => <TextField {...params} label="Search Center" margin="dense" fullWidth />}
          />
        </DialogContent>
        <DialogActions sx={{ pr: 3 }}>
          <Button onClick={() => setIsAddCenterModalOpen(false)}>Cancel</Button>
          <Button variant="contained" startIcon={<AddIcon />} disabled={!selectedNewCenter} onClick={handleAddCenterToCluster}>Add</Button>
        </DialogActions>
      </Dialog>

      {/* Center Already Assigned — overwrite */}
      <Dialog open={isOverwriteDialogOpen} onClose={() => setIsOverwriteDialogOpen(false)}>
        <DialogTitle>Center Already Assigned</DialogTitle>
        <DialogContent dividers>
          <Typography>
            This center is already assigned to cluster '{pendingCenterAssignment?.clusterName}'. Do you want to reassign it to '{selectedCluster?.clusterName}'?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ pr: 3 }}>
          <Button onClick={() => setIsOverwriteDialogOpen(false)}>No</Button>
          <Button variant="contained" onClick={addCenterToCluster}>Yes</Button>
        </DialogActions>
      </Dialog>

      {/* Reassign Blocked */}
      <Dialog open={Boolean(reassignBlockedCluster)} onClose={() => setReassignBlockedCluster(null)}>
        <DialogTitle>Reassignment Not Allowed</DialogTitle>
        <DialogContent dividers>
          <Typography>
            '{reassignBlockedCluster?.centerName}' is the only center assigned to the cluster '{reassignBlockedCluster?.clusterName}'. You cannot remove it unless the cluster has at least one other center.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ pr: 3 }}>
          <Button onClick={() => setReassignBlockedCluster(null)} autoFocus>OK</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default ClusterDetailsPanel;
