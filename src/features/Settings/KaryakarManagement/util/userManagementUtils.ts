import { Center, Cluster, Region } from '../../../../common/types/types';

export const getRegionIdByRegionName = (
  regions: Region[],
  regionName: string
) => {
  const region = regions.find((r) => r.regionName === regionName);
  return region?.regionId;
};

export const getCenterIdByCenternName = (
  centers: Center[],
  centerName: string
) => {
  const center = centers.find((c) => c.centerName === centerName);
  return center?.centerId;
};

export const getClusterIdByClusterName = (
  clusters: Cluster[],
  clusterName: string
) => {
  const cluster = clusters.find((c) => c.clusterName === clusterName);
  return cluster?.clusterId;
};

export const getClusterNameByClusterId = (
  clusters: Cluster[],
  clusterId: number
) => {
  const cluster = clusters.find((c) => c.clusterId === clusterId);
  return cluster?.clusterName;
};
