import { useState } from 'react';
import { SelectChangeEvent } from '@mui/material';
import { MRT_Row } from 'material-react-table';
import { fetchCentersByRegion } from '../../../../api/location/locationsApi';
import { Center, Cluster, Karyakar, Region, UserDetails } from '../../../../common/types/types';
import {
  getCenterIdByCenternName,
  getClusterIdByClusterName,
  getClusterNameByClusterId,
  getRegionIdByRegionName,
} from '../util/userManagementUtils';

export const useKaryakarForm = (regions: Region[], clusters: Cluster[]) => {
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedCenter, setSelectedCenter] = useState('');
  const [selectedCluster, setSelectedCluster] = useState('');
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserDetails | undefined>();
  const [selectedMail, setSelectedMail] = useState('');
  const [centers, setCenters] = useState<Center[]>([]);

  const getCenters = async (regionName: string) => {
    const regionId = getRegionIdByRegionName(regions, regionName);
    if (regionId) {
      try {
        const data = await fetchCentersByRegion(regionId);
        setCenters(data);
      } catch (error) {
        console.error('Error fetching centers: ', error);
      }
    }
  };

  const handleRegionChange = (e: SelectChangeEvent<string>) => {
    const regionName = e.target.value;
    setSelectedRegion(regionName);
    setSelectedCluster('');
    if (regionName) getCenters(regionName);
  };

  const handleCenterChange = (e: SelectChangeEvent<string>) => {
    setSelectedCenter(e.target.value);
  };

  const handleClusterChange = (e: SelectChangeEvent<string>) => {
    setSelectedCluster(e.target.value);
  };

  const handleUserSelect = (_e: unknown, value: UserDetails | null) => {
    if (value) {
      setSelectedUser(value);
      setSelectedMail(value.mail);
    } else {
      setSelectedMail('');
    }
  };

  const resetChanges = () => {
    setSelectedRegion('');
    setCenters([]);
    setSelectedCenter('');
    setSelectedCluster('');
    setSelectedRoles([]);
    setSelectedUser(undefined);
    setSelectedMail('');
  };

  const isCGC = (roles: string[]): boolean => roles.includes('cgc');

  // Pre-populate form fields when opening edit dialog
  const populateForEdit = (row: MRT_Row<Karyakar>) => {
    if (row.getValue('regionName')) {
      getCenters(row.getValue('regionName'));
      setSelectedRegion(row.getValue('regionName'));
    }
    if (row.getValue('centerName')) {
      setSelectedCenter(row.getValue('centerName'));
    }
    if (row.getValue('roleNames')) {
      setSelectedRoles(row.getValue('roleNames'));
    }
    if (row.getValue('clusterId')) {
      setSelectedCluster(
        getClusterNameByClusterId(clusters, row.getValue('clusterId'))!
      );
    }
  };

  // Helpers for resolving IDs when saving
  const getRegionId = () => getRegionIdByRegionName(regions, selectedRegion);
  const getCenterId = () => getCenterIdByCenternName(centers, selectedCenter);
  const getClusterId = () => getClusterIdByClusterName(clusters, selectedCluster);

  return {
    selectedRegion,
    selectedCenter,
    selectedCluster,
    selectedRoles,
    setSelectedRoles,
    selectedUser,
    selectedMail,
    centers,
    handleRegionChange,
    handleCenterChange,
    handleClusterChange,
    handleUserSelect,
    resetChanges,
    isCGC,
    populateForEdit,
    getRegionId,
    getCenterId,
    getClusterId,
  };
};
