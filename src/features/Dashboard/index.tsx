import { Navigate } from 'react-router-dom';
import useUserRole from '../../common/hooks/useUserRole';
import { PATHS } from '../../router/paths';
import AdminDashboard from './components/AdminDashboard';
import GkDashboard from './components/GkDashboard';
import GcCgcDashboard from './components/GcCgcDashboard';
import RgcDashboard from './components/RgcDashboard';

/**
 * Top-level Dashboard — role-based router.
 *
 * Phase 3 done: AdminDashboard (it-admin / gc-admin).
 * Phase 4 done: GkDashboard (gk / teacher).
 * Phase 5 done: GcCgcDashboard (gc / cgc).
 * Phase 6 done: RgcDashboard (rgc).
 */
const DashboardPage = () => {
  const { isAdmin, isGcAdmin, isRgc, isCgc, isGc, isGk } = useUserRole();

  if (isAdmin || isGcAdmin) return <AdminDashboard />;
  if (isGk)                 return <GkDashboard />;
  if (isRgc)                return <RgcDashboard />;
  if (isCgc || isGc)        return <GcCgcDashboard />;

  // Unrecognised / unauthenticated role falls back to HomePage
  return <Navigate to={PATHS.HOME} replace />;
};


export default DashboardPage;
