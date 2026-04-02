import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  deleteKaryakar as apiDeleteKaryakar,
  getBkRoles,
  getKaryakars,
  saveKaryakar,
  searchKaryakars,
} from '../../../../api/karykar/karyakar';
import { fetchClustersData } from '../../../../api/clusters/clustersApi';
import { fetchRegions } from '../../../../api/location/locationsApi';
import {
  BkRole,
  Cluster,
  Karyakar,
  Region,
  UserDetails,
} from '../../../../common/types/types';

const ADMIN_ROLES = ['gc-admin', 'it-admin'];

const LOOKUP_CACHE = { staleTime: Infinity, gcTime: 60 * 60 * 1000 } as const;

export const KARYAKARS_QUERY_KEY = 'karyakars' as const;
const REGIONS_QUERY_KEY = 'karyakar-regions' as const;
const CLUSTERS_QUERY_KEY = 'karyakar-clusters' as const;
const USERS_QUERY_KEY = 'karyakar-users' as const;
const ROLES_QUERY_KEY = 'karyakar-roles' as const;

type RawUserSearchResult = Omit<UserDetails, 'centerName' | 'regionName'> & {
  city?: string;
  state?: string;
};

const mapUserDetails = (item: RawUserSearchResult): UserDetails => ({
  userId: item.userId,
  bkId: item.bkId,
  displayName: item.displayName,
  mail: item.mail,
  jobTitle: item.jobTitle,
  centerName: item.city,
  regionName: item.state,
});

export const useKaryakarData = (isItAdmin: boolean) => {
  const queryClient = useQueryClient();

  const karyakarsQuery = useQuery<Karyakar[]>({
    queryKey: [KARYAKARS_QUERY_KEY],
    queryFn: getKaryakars,
  });

  const regionsQuery = useQuery<Region[]>({
    queryKey: [REGIONS_QUERY_KEY],
    queryFn: fetchRegions,
    ...LOOKUP_CACHE,
  });

  const clustersQuery = useQuery<Cluster[]>({
    queryKey: [CLUSTERS_QUERY_KEY],
    queryFn: fetchClustersData,
    ...LOOKUP_CACHE,
  });

  const usersQuery = useQuery<UserDetails[]>({
    queryKey: [USERS_QUERY_KEY],
    queryFn: async () => {
      const response = await searchKaryakars();
      return response.map(mapUserDetails);
    },
    ...LOOKUP_CACHE,
  });

  const rolesQuery = useQuery<BkRole[]>({
    queryKey: [ROLES_QUERY_KEY, isItAdmin],
    queryFn: async () => {
      const roles = await getBkRoles();
      return isItAdmin
        ? roles
        : roles.filter((r: BkRole) => !ADMIN_ROLES.includes(r.roleName));
    },
    ...LOOKUP_CACHE,
  });

  const saveKaryakarMutation = useMutation({
    mutationFn: saveKaryakar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KARYAKARS_QUERY_KEY] });
    },
  });

  const deleteKaryakarMutation = useMutation({
    mutationFn: (userId: number) => apiDeleteKaryakar(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KARYAKARS_QUERY_KEY] });
    },
  });

  return {
    karyakars: karyakarsQuery.data ?? [],
    users: usersQuery.data ?? [],
    regions: regionsQuery.data ?? [],
    clusters: clustersQuery.data ?? [],
    availableRoles: rolesQuery.data ?? [],
    isLoadingKaryakars: karyakarsQuery.isLoading,
    saveKaryakarMutation,
    deleteKaryakarMutation,
  };
};
