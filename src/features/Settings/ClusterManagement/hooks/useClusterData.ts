import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  addClusterCenter,
  createCluster,
  deleteCluster,
  fetchClustersData,
  removeClusterCenter,
  updateCluster,
} from '../../../../api/clusters/clustersApi';
import {
  createCenter,
  fetchAllCenters,
  fetchRegions,
} from '../../../../api/location/locationsApi';
import { getKaryakars } from '../../../../api/karykar/karyakar';
import { Center, Cluster, Karyakar, Region } from '../../../../common/types/types';

const LOOKUP_CACHE = { staleTime: Infinity, gcTime: 60 * 60 * 1000 } as const;

export const CM_CLUSTERS_QUERY_KEY = 'cm-clusters' as const;
const CM_CENTERS_QUERY_KEY = 'cm-centers' as const;
const CM_REGIONS_QUERY_KEY = 'cm-regions' as const;
const CM_KARYAKARS_QUERY_KEY = 'cm-karyakars' as const;

export const useClusterData = () => {
  const queryClient = useQueryClient();

  const clustersQuery = useQuery<Cluster[]>({
    queryKey: [CM_CLUSTERS_QUERY_KEY],
    queryFn: fetchClustersData,
  });

  const centersQuery = useQuery<Center[]>({
    queryKey: [CM_CENTERS_QUERY_KEY],
    queryFn: fetchAllCenters,
    ...LOOKUP_CACHE,
  });

  const regionsQuery = useQuery<Region[]>({
    queryKey: [CM_REGIONS_QUERY_KEY],
    queryFn: fetchRegions,
    ...LOOKUP_CACHE,
  });

  const karyakarsQuery = useQuery<Karyakar[]>({
    queryKey: [CM_KARYAKARS_QUERY_KEY],
    queryFn: () => getKaryakars() as Promise<Karyakar[]>,
    ...LOOKUP_CACHE,
  });

  const invalidateClusters = () =>
    queryClient.invalidateQueries({ queryKey: [CM_CLUSTERS_QUERY_KEY] });

  const createClusterMutation = useMutation({
    mutationFn: (name: string) => createCluster(name),
    onSuccess: invalidateClusters,
  });

  const deleteClusterMutation = useMutation({
    mutationFn: (clusterId: number) => deleteCluster(clusterId),
    onSuccess: invalidateClusters,
  });

  const updateClusterMutation = useMutation({
    mutationFn: (cluster: Cluster) => updateCluster(cluster),
    onSuccess: invalidateClusters,
  });

  const addClusterCenterMutation = useMutation({
    mutationFn: ({ clusterId, centerId, regionId }: { clusterId: number; centerId: number; regionId: number }) =>
      addClusterCenter(clusterId, centerId, regionId),
    onSuccess: invalidateClusters,
  });

  const removeClusterCenterMutation = useMutation({
    mutationFn: ({ clusterId, centerId }: { clusterId: number; centerId: number }) =>
      removeClusterCenter(clusterId, centerId),
    onSuccess: invalidateClusters,
  });

  const createCenterMutation = useMutation({
    mutationFn: ({ name, code, regionId }: { name: string; code: string; regionId: number }) =>
      createCenter(name, code, regionId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [CM_CENTERS_QUERY_KEY] }),
  });

  return {
    allClusters: clustersQuery.data ?? [],
    allCenters: centersQuery.data ?? [],
    regions: regionsQuery.data ?? [],
    karyakars: karyakarsQuery.data ?? [],
    isLoading: clustersQuery.isLoading,
    createClusterMutation,
    deleteClusterMutation,
    updateClusterMutation,
    addClusterCenterMutation,
    removeClusterCenterMutation,
    createCenterMutation,
  };
};
