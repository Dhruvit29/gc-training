import { AxiosError } from 'axios';
import axiosInstance from '../config/axiosInstance';
import {
  CLUSTER_CENTER_REMOVE_URL,
  CLUSTER_CENTER_SAVE_URL,
  CLUSTER_DELETE_URL,
  CLUSTER_UPDATE_URL,
  CLUSTERS_URL,
} from '../config/constants';
import { Cluster } from '../../common/types/types';

function getApiErrorMessage(e: unknown, fallback: string): string {
  if (e instanceof AxiosError && e.response?.data) {
    const msg = (e.response.data as { message?: string }).message;
    if (msg) return msg;
  }
  return fallback;
}

export const fetchClustersData = async (): Promise<Cluster[]> => {
  try {
    const response = await axiosInstance.get<Cluster[]>(CLUSTERS_URL);
    return response.data;
  } catch (e) {
    console.error('fetchClustersData error:', e);
    throw new Error(getApiErrorMessage(e, 'Failed to fetch clusters.'));
  }
};

export const createCluster = async (
  clusterName: string
): Promise<Cluster> => {
  try {
    const response = await axiosInstance.post<Cluster>(CLUSTERS_URL, {
      clusterName,
    });
    return response.data;
  } catch (e) {
    console.error('createCluster error:', e);
    throw new Error(getApiErrorMessage(e, 'Failed to create cluster.'));
  }
};

export const deleteCluster = async (clusterId: number): Promise<void> => {
  try {
    await axiosInstance.delete(CLUSTER_DELETE_URL(clusterId));
  } catch (e) {
    console.error('deleteCluster error:', e);
    throw new Error(getApiErrorMessage(e, 'Failed to delete cluster.'));
  }
};

export const addClusterCenter = async (
  clusterId: number,
  centerId: number,
  regionId: number
): Promise<void> => {
  try {
    await axiosInstance.post(CLUSTER_CENTER_SAVE_URL, { clusterId, centerId, regionId });
  } catch (e) {
    console.error('addClusterCenter error:', e);
    throw new Error(getApiErrorMessage(e, 'Failed to add center to cluster.'));
  }
};

export const removeClusterCenter = async (
  clusterId: number,
  centerId: number
): Promise<void> => {
  try {
    await axiosInstance.delete(CLUSTER_CENTER_REMOVE_URL(clusterId, centerId));
  } catch (e) {
    console.error('removeClusterCenter error:', e);
    throw new Error(getApiErrorMessage(e, 'Failed to remove center from cluster.'));
  }
};

export const updateCluster = async (cluster: Cluster) => {
  try {
    const response = await axiosInstance.post(CLUSTER_UPDATE_URL, {
      clusterId: cluster.clusterId,
      clusterName: cluster.clusterName,
      centerId: cluster.centerId,
      center: cluster.center,
      regionId: cluster.regionId,
      region: cluster.region,
      clusterAddress: cluster.clusterAddress,
      clusterLeadId: cluster.clusterLeadId,
      clusterLeadName: cluster.clusterLeadName,
      clusterLeadPhone: cluster.clusterLeadPhone,
      vicharanSant: cluster.vicharanSant,
      isDeleted: cluster.isDeleted,
    });
    return response.data;
  } catch (e) {
    console.error('updateCluster error:', e);
    throw new Error(getApiErrorMessage(e, 'Failed to update cluster.'));
  }
};
