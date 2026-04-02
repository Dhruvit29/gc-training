import { useSelector } from 'react-redux';
import { getUserProfile } from '../../redux/userSlice';
import { UserRole } from '../types/types';

interface UserRegion {
  regionId: number;
  code: string;
  regionName: string;
}

interface UserCenter {
  centerId: number;
  code: string;
  centerName: string;
  regionId: number;
}

interface UserProfile {
  userId?: number;
  roles?: string[];
  userRegions?: UserRegion[];
  userCenters?: UserCenter[];
  department?: string;
}

export interface UseUserRoleResult {
  role: UserRole;
  userId: number | undefined;
  regionId: number | undefined;
  centerId: number | undefined;
  department: string | undefined;
  isAdmin: boolean;
  isGcAdmin: boolean;
  isRgc: boolean;
  isCgc: boolean;
  isGc: boolean;
  isGk: boolean;
}

const useUserRole = (): UseUserRoleResult => {
  const profile = useSelector(getUserProfile) as UserProfile;
  const roles = profile?.roles ?? [];
  const role: UserRole = roles[0] ?? '';

  return {
    role,
    userId: profile?.userId,
    regionId: profile?.userRegions?.[0]?.regionId,
    centerId: profile?.userCenters?.[0]?.centerId,
    department: profile?.department,
    isAdmin: roles.includes('it-admin'),
    isGcAdmin: roles.includes('gc-admin'),
    isRgc: roles.includes('rgc'),
    isCgc: roles.includes('cgc'),
    isGc: roles.includes('gc'),
    isGk: roles.includes('gk'),
  };
};

export default useUserRole;
