import { Breadcrumbs, Link, Typography } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeIcon from '@mui/icons-material/Home';
import { useLocation, useNavigate } from 'react-router-dom';
import { AppPath, isAppPath, PATH_LABELS, PATHS } from '../../../router/paths';

/**
 * Auto-generated breadcrumb trail based on the current URL and PATH_LABELS.
 *
 * Walks up the `parent` chain defined in PATH_LABELS to build an ancestry
 * list, then renders MUI Breadcrumbs with clickable ancestors and a
 * non-clickable current page.
 *
 * Hidden on the Dashboard root (no breadcrumbs needed at the top level).
 */
const GcBreadcrumbs: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // Build the breadcrumb chain by walking up the parent tree
  if (!isAppPath(pathname)) return null;

  const crumbs: { label: string; path: AppPath }[] = [];
  let current: AppPath | undefined = pathname as AppPath;

  while (current) {
    const entry = PATH_LABELS[current];
    if (!entry) break;
    crumbs.unshift({ label: entry.label, path: current });
    current = entry.parent;
  }

  if (crumbs.length === 0) return null;

  return (
    <Breadcrumbs
      separator={<NavigateNextIcon fontSize="small" />}
      aria-label="breadcrumb"
      sx={{ px: { xs: 1.5, sm: 2, md: 3 }, py: 1.5 }}
    >
      {crumbs.slice(0, -1).map((crumb) => (
        <Link
          key={crumb.path}
          component="button"
          variant="body2"
          underline="hover"
          color="text.secondary"
          onClick={() => navigate(crumb.path)}
          sx={{ cursor: 'pointer', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
        >
          {crumb.path === PATHS.DASHBOARD ? <HomeIcon fontSize="small" /> : crumb.label}
        </Link>
      ))}
      <Typography variant="body2" color="text.primary" sx={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
        {crumbs[crumbs.length - 1].path === PATHS.DASHBOARD ? <HomeIcon fontSize="small" /> : crumbs[crumbs.length - 1].label}
      </Typography>
    </Breadcrumbs>
  );
};

export default GcBreadcrumbs;
