import { useState } from 'react';
import { Alert, Box, Snackbar, Tab, Tabs, useMediaQuery } from '@mui/material';
import { useSelector } from 'react-redux';
import Title from '../../../common/components/Title';
import GcPageContainer from '../../../common/components/GcPageContainer';
import { getUserProfile } from '../../../redux/userSlice';
import { Cluster } from '../../../common/types/types';
import theme from '../../../app/theme';
import { useClusterData } from './hooks/useClusterData';
import ClusterListPanel from './components/ClusterListPanel';
import ClusterDetailsPanel from './components/ClusterDetailsPanel';
import CenterListPanel from './components/CenterListPanel';

const ClusterManagement = () => {
  const userProfile = useSelector(getUserProfile);
  const isAdmin = userProfile?.role === 'it-admin';
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [activeTab, setActiveTab] = useState(0);
  const [selectedCluster, setSelectedCluster] = useState<Cluster | null>(null);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'error' | 'warning' | 'success' | 'info'>('error');

  const {
    allClusters,
    allCenters,
    regions,
    karyakars,
    createClusterMutation,
    deleteClusterMutation,
    updateClusterMutation,
    addClusterCenterMutation,
    removeClusterCenterMutation,
    createCenterMutation,
  } = useClusterData();

  const showError = (message: string) => {
    setSnackbarSeverity('error');
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const showWarning = (message: string) => {
    setSnackbarSeverity('warning');
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };

  const handleClusterSelect = (cluster: Cluster | null) => {
    setSelectedCluster(cluster);
    if (cluster && isMobile) setActiveTab(1);
  };

  const handleClusterDelete = () => {
    setSelectedCluster(null);
    if (isMobile) setActiveTab(0);
  };

  return (
    <>
      <Title titleHeader="Cluster Management" />
      <GcPageContainer sx={{ p: '10px' }}>
        {isMobile && (
          <Tabs
            value={activeTab}
            onChange={(_, v) => setActiveTab(v)}
            variant="fullWidth"
            sx={{ borderBottom: 1, borderColor: 'divider', mb: 1 }}
          >
            <Tab label="Clusters" />
            <Tab label="Details" disabled={!selectedCluster} />
            <Tab label="Centers" />
          </Tabs>
        )}
        <Box display="flex" gap={4} p={1} flexDirection={{ xs: 'column', md: 'row' }}>
          <ClusterListPanel
            allClusters={allClusters}
            selectedCluster={selectedCluster}
            onClusterSelect={handleClusterSelect}
            regions={regions}
            isMobile={isMobile}
            activeTab={activeTab}
            isAdmin={isAdmin}
            createClusterMutation={createClusterMutation}
            onShowError={showError}
            onShowWarning={showWarning}
          />
          <ClusterDetailsPanel
            selectedCluster={selectedCluster}
            allClusters={allClusters}
            allCenters={allCenters}
            karyakars={karyakars}
            isAdmin={isAdmin}
            activeTab={activeTab}
            deleteClusterMutation={deleteClusterMutation}
            updateClusterMutation={updateClusterMutation}
            addClusterCenterMutation={addClusterCenterMutation}
            removeClusterCenterMutation={removeClusterCenterMutation}
            onClusterDelete={handleClusterDelete}
            onShowError={showError}
            onShowWarning={showWarning}
          />
          <CenterListPanel
            allCenters={allCenters}
            allClusters={allClusters}
            regions={regions}
            activeTab={activeTab}
            createCenterMutation={createCenterMutation}
            onShowError={showError}
          />
        </Box>
      </GcPageContainer>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={(_, reason) => { if (reason !== 'clickaway') setSnackbarOpen(false); }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbarOpen(false)} severity={snackbarSeverity} variant="filled" sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ClusterManagement;
