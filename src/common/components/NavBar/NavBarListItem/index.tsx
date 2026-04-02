import React, { useEffect, useState } from 'react';
import { ExpandLess, ExpandMore } from '@mui/icons-material';
import {
  Collapse,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Popover,
  Tooltip,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import GradeIcon from '@mui/icons-material/Grade';
import TGBookIcon from '@mui/icons-material/Book';
import RegistrationlistIcon from '@mui/icons-material/ChecklistOutlined';
import RegisterIcon from '@mui/icons-material/HowToReg';
import BookIcon from '@mui/icons-material/LocalLibrary';
import SupportFormIcon from '@mui/icons-material/HelpCenter';
import SupportIcon from '@mui/icons-material/Support';
import TaskIcon from '@mui/icons-material/Task';
import ShippingIcon from '@mui/icons-material/LocalShipping';
import SettingsIcon from '@mui/icons-material/AdminPanelSettings';
import AppSettingsIcon from '@mui/icons-material/SettingsApplications';
import SyncIcon from '@mui/icons-material/Sync';
import ClassIcon from '@mui/icons-material/Class';
import AttendanceIcon from '@mui/icons-material/EventAvailable';
import KaryakarsIcon from '@mui/icons-material/PeopleAlt';
import ClusterIcon from '@mui/icons-material/GroupWorkTwoTone';
import DisplaySettingsIcon from '@mui/icons-material/DisplaySettings';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import VideoLibraryOutlinedIcon from '@mui/icons-material/VideoLibraryOutlined';
import OnDeviceTrainingRoundedIcon from '@mui/icons-material/OnDeviceTrainingRounded';
import ReportsIcon from '@mui/icons-material/Leaderboard';
import ResultsReportIcon from '@mui/icons-material/PollTwoTone';
import AttendanceReportIcon from '@mui/icons-material/LibraryAddCheck';
import GradingReportIcon from '@mui/icons-material/Grading';
import NewspaperIcon from '@mui/icons-material/Newspaper';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useLocation, useNavigate } from 'react-router-dom';
import theme from '../../../../app/theme';
import { hasResourceAccess } from '../../../util/featureAccessUtil';
import { PRIVILEDGE_TYPE, RESOURCE_NAME } from '../../../constants';
import { AppPath, PATHS } from '../../../../router/paths';
import { SCHEDULE_LINK } from '../../../../api/config/constants';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * Feature access shape shared between NavBarListItem and AppShell.
 * Exported so AppShell can import it rather than redefining it inline.
 */
export interface FeatureAction {
  actionName: string;
  enabled: boolean;
}

export interface FeatureResource {
  resourceName: string;
  privilegeTypes: string[];
}

export interface FeatureAccess {
  actions: FeatureAction[];
  resources: FeatureResource[];
}

/**
 * A submenu item that navigates to an internal route via React Router.
 * `link` is a typed AppPath — only registered paths are accepted.
 */
interface InternalSubMenuItem {
  linkText: string;
  link: AppPath;
  isVisible: boolean;
  icon: React.ReactNode;
  isExternalLink?: false;
  externalUrl?: never;
}

/**
 * A submenu item that opens an external URL in a new tab.
 * Omitting `link` ensures React Router's `navigate()` is never called for it.
 */
interface ExternalSubMenuItem {
  linkText: string;
  link?: never;
  isVisible: boolean;
  icon: React.ReactNode;
  isExternalLink: true;
  externalUrl: string;
}

type SubMenuItem = InternalSubMenuItem | ExternalSubMenuItem;

interface NavMenuItem {
  icon: React.ReactNode;
  text: string;
  isVisible: boolean;
  idx: number;
  menuOpen: boolean;
  submenu: SubMenuItem[];
}

export interface NavBarListItemProps {
  roles: string[];
  featureAccess: FeatureAccess;
  onClose?: () => void;
  /** When true (desktop only), the drawer shows icons only with popover flyouts. */
  collapsed?: boolean;
}

// ---------------------------------------------------------------------------
// Shared active-item sx — applied to every ListItemButton that can be selected
// ---------------------------------------------------------------------------

const activeItemSx = {
  '&.Mui-selected': {
    backgroundColor: theme.palette.nav.activeBg,
    boxShadow: `inset 4px 0 0 ${theme.palette.nav.activeBorder}`,
    '& .MuiListItemIcon-root': { color: theme.palette.nav.activeBorder },
    '& .MuiListItemText-primary': {
      fontWeight: 700,
      color: theme.palette.nav.activeText,
    },
  },
  '&.Mui-selected:hover': {
    backgroundColor: theme.palette.nav.subHover,
  },
} as const;

// ---------------------------------------------------------------------------
// NavBarListItem
// ---------------------------------------------------------------------------

const NavBarListItem: React.FC<NavBarListItemProps> = ({
  roles,
  featureAccess,
  onClose,
  collapsed = false,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuIndex, setMenuIndex] = useState(0);

  /** Popover state — which menu's flyout is open and where it's anchored. */
  const [popover, setPopover] = useState<{
    anchorEl: HTMLElement;
    menuIdx: number;
  } | null>(null);

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  const handleMenuClick = (index: number) => {
    setMenuIndex(index);
  };

  const handlePopoverOpen = (
    event: React.MouseEvent<HTMLElement>,
    menuIdx: number,
  ) => {
    setPopover({ anchorEl: event.currentTarget, menuIdx });
  };

  const handlePopoverClose = () => setPopover(null);

  /**
   * Navigate to an internal route and close the mobile drawer (if provided).
   */
  const handleInternalNavigation = (path: AppPath) => {
    navigate(path);
    onClose?.();
    handlePopoverClose();
  };

  /**
   * Open an external URL in a new tab and close the mobile drawer.
   * `noopener,noreferrer` prevents the opened tab from accessing
   * window.opener and avoids leaking the Referer header.
   */
  const handleExternalNavigation = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose?.();
    handlePopoverClose();
  };

  const hasAccessTo = (actionName: string): boolean =>
    featureAccess?.actions?.some(
      (a) => a.actionName === actionName && a.enabled
    ) ?? false;

  // ---------------------------------------------------------------------------
  // Menu definition
  //
  // All `link` values are AppPath constants from PATHS — no bare strings.
  // External links omit `link` and use isExternalLink + externalUrl instead.
  // The discriminated union type (SubMenuItem) enforces this at compile time.
  // ---------------------------------------------------------------------------

  const regMenuJson: NavMenuItem[] = [
    {
      icon: <DashboardIcon />,
      text: 'Dashboard',
      isVisible: roles.length > 0,
      idx: 0,
      menuOpen: menuIndex === 0,
      submenu: [
        {
          linkText: 'Dashboard',
          link: PATHS.DASHBOARD,
          isVisible: true,
          icon: <DashboardIcon fontSize="small" />,
        },
      ],
    },
    {
      icon: <ClassIcon />,
      text: 'My Classes',
      isVisible: hasAccessTo('My Classes'),
      idx: 1,
      menuOpen: menuIndex === 1,
      submenu: [
        {
          linkText: 'Landing Page',
          isVisible: true,
          icon: <NewspaperIcon fontSize="small" />,
          isExternalLink: true,
          externalUrl: SCHEDULE_LINK,
        },
        {
          linkText: 'Attendance',
          link: PATHS.CLASSES_ATTENDANCE,
          isVisible: true,
          icon: <AttendanceIcon fontSize="small" />,
        },
        {
          linkText: 'Grades',
          link: PATHS.CLASSES_GRADES,
          isVisible: true,
          icon: <GradeIcon fontSize="small" />,
        },
      ],
    },
    {
      icon: <RegisterIcon />,
      text: 'Registration',
      isVisible: hasAccessTo('Registration'),
      idx: 2,
      menuOpen: menuIndex === 2,
      submenu: [
        {
          linkText: 'Registration List',
          link: PATHS.REGISTRATION,
          isVisible: true,
          icon: <RegistrationlistIcon fontSize="small" />,
        },
      ],
    },
    {
      icon: <BookIcon />,
      text: 'Book Distribution',
      isVisible: hasAccessTo('Book Distribution'),
      idx: 3,
      menuOpen: menuIndex === 3,
      submenu: [
        {
          linkText: 'Shipping Summary',
          link: PATHS.BOOK_SUMMARY,
          isVisible: hasAccessTo('Shipping Summary'),
          icon: <ShippingIcon fontSize="small" />,
        },
        {
          linkText: 'Distribution List',
          link: PATHS.BOOK_DISTRIBUTION,
          isVisible:
            roles.includes('it-admin') ||
            roles.includes('cgc') ||
            roles.includes('rgc') ||
            roles.includes('gc'),
          icon: <RegistrationlistIcon fontSize="small" />,
        },
        {
          linkText: 'TG Distribution',
          link: PATHS.TG_DISTRIBUTION,
          isVisible: roles.includes('it-admin'),
          icon: <TGBookIcon fontSize="small" />,
        },
      ],
    },
    {
      icon: <ReportsIcon />,
      text: 'Reports',
      isVisible: hasAccessTo('Reports'),
      idx: 4,
      menuOpen: menuIndex === 4,
      submenu: [
        {
          linkText: 'Attendance',
          link: PATHS.REPORTS_ATTENDANCE,
          isVisible: hasAccessTo('Reports'),
          icon: <AttendanceReportIcon fontSize="small" />,
        },
        {
          linkText: 'Registration',
          link: PATHS.REPORTS_REGISTRATION,
          isVisible: hasAccessTo('Reports'),
          icon: <RegisterIcon fontSize="small" />,
        },
        {
          linkText: 'Results',
          link: PATHS.REPORTS_RESULTS,
          isVisible: hasAccessTo('Reports'),
          icon: <ResultsReportIcon fontSize="small" />,
        },
        {
          linkText: 'Grading',
          link: PATHS.REPORTS_GRADING,
          isVisible: hasAccessTo('Reports'),
          icon: <GradingReportIcon fontSize="small" />,
        },
      ],
    },
    {
      icon: <SupportIcon />,
      text: 'Support',
      isVisible: roles.length > 0,
      idx: 5,
      menuOpen: menuIndex === 5,
      submenu: [
        {
          linkText: 'Support Form',
          link: PATHS.SUPPORT,
          isVisible: true,
          icon: <SupportFormIcon fontSize="small" />,
        },
        {
          linkText: 'Inquiries',
          link: PATHS.INQUIRIES,
          isVisible: true,
          icon: <TaskIcon fontSize="small" />,
        },
        {
          linkText: 'Tickets',
          link: PATHS.TICKETS,
          isVisible: roles.includes('it-admin'),
          icon: <SupportFormIcon fontSize="small" />,
        },
      ],
    },
    {
      icon: <SettingsIcon />,
      text: 'Settings',
      isVisible: hasAccessTo('Settings'),
      idx: 6,
      menuOpen: menuIndex === 6,
      submenu: [
        {
          linkText: 'App Settings',
          link: PATHS.SETTINGS,
          isVisible: hasAccessTo('App Settings'),
          icon: <AppSettingsIcon fontSize="small" />,
        },
        {
          linkText: 'Data Sync',
          link: PATHS.SETTINGS_SYNC,
          isVisible: hasAccessTo('Data Sync'),
          icon: <SyncIcon fontSize="small" />,
        },
        {
          linkText: 'Karyakar Management',
          link: PATHS.SETTINGS_KARYAKARS,
          isVisible: hasResourceAccess(
            featureAccess,
            RESOURCE_NAME.KARYAKAR,
            PRIVILEDGE_TYPE.READ
          ),
          icon: <KaryakarsIcon fontSize="small" />,
        },
        {
          linkText: 'Clusters and Centers',
          link: PATHS.SETTINGS_CLUSTERS,
          isVisible: hasAccessTo('Clusters and Centers'),
          icon: <ClusterIcon fontSize="small" />,
        },
        {
          linkText: 'Class Management',
          link: PATHS.SETTINGS_CLASSES,
          isVisible: hasResourceAccess(
            featureAccess,
            RESOURCE_NAME.CLASSES,
            PRIVILEDGE_TYPE.READ
          ),
          icon: <DisplaySettingsIcon fontSize="small" />,
        },
        {
          linkText: 'Grades',
          link: PATHS.SETTINGS_GRADES,
          isVisible: roles.includes('it-admin'),
          icon: <GradeIcon fontSize="small" />,
        },
        {
          linkText: 'Schedules',
          link: PATHS.SETTINGS_SCHEDULES,
          isVisible: hasResourceAccess(
            featureAccess,
            RESOURCE_NAME.CLASSES,
            PRIVILEDGE_TYPE.READ
          ),
          icon: <CalendarMonthIcon fontSize="small" />,
        },
      ],
    },
    {
      icon: <OnDeviceTrainingRoundedIcon />,
      text: 'Training',
      isVisible: hasAccessTo('Training'),
      idx: 7,
      menuOpen: menuIndex === 7,
      submenu: [
        {
          linkText: 'Training 1',
          link: PATHS.TRAINING,
          isVisible: true,
          icon: <VideoLibraryOutlinedIcon fontSize="small" />,
        },
        {
          linkText: 'Training 2',
          link: PATHS.TRAINING2,
          isVisible: true,
          icon: <VideoLibraryOutlinedIcon fontSize="small" />,
        },
      ],
    },
  ];

  // ---------------------------------------------------------------------------
  // Sync expanded menu group with current URL on mount & navigation
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const activeMenu = regMenuJson.find((menu) =>
      menu.submenu.some(
        (sub) => !sub.isExternalLink && sub.link === location.pathname,
      ),
    );
    if (activeMenu) {
      setMenuIndex(activeMenu.idx);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // ---------------------------------------------------------------------------
  // Render — collapsed (icons-only) mode
  // ---------------------------------------------------------------------------

  if (collapsed) {
    const visibleMenus = regMenuJson.filter((m) => m.isVisible);
    return (
      <List disablePadding>
        {visibleMenus.map((menu, idx) => {
          const isPopoverOpen = popover?.menuIdx === menu.idx;
          const visibleSubItems = menu.submenu.filter((s) => s.isVisible);

          return (
            <React.Fragment key={menu.text}>
              {idx > 0 && (
                <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mx: 1, my: 0.5 }} />
              )}
              <Tooltip title={menu.text} placement="right" arrow>
                <ListItem disablePadding>
                  <ListItemButton
                    onClick={(e) => handlePopoverOpen(e, menu.idx)}
                    sx={{
                      justifyContent: 'center',
                      px: 1,
                      py: 0.75,
                      backgroundColor: isPopoverOpen
                        ? theme.palette.nav.itemHover
                        : undefined,
                      '&:hover': { backgroundColor: theme.palette.nav.itemHover },
                      transition: 'background-color 0.2s ease',
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        color: theme.palette.nav.text,
                        minWidth: 0,
                        justifyContent: 'center',
                      }}
                    >
                      {menu.icon}
                    </ListItemIcon>
                  </ListItemButton>
                </ListItem>
              </Tooltip>

              {/* Submenu flyout popover */}
              <Popover
                open={isPopoverOpen}
                anchorEl={popover?.anchorEl ?? null}
                onClose={handlePopoverClose}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                slotProps={{
                  paper: {
                    sx: {
                      backgroundColor: theme.palette.nav.popoverBg,
                      color: theme.palette.nav.text,
                      minWidth: 200,
                      ml: '2px',
                    },
                  },
                }}
              >
                <List dense disablePadding>
                  {visibleSubItems.map((subM) => {
                    const isActive =
                      !subM.isExternalLink && location.pathname === subM.link;
                    return (
                      <ListItemButton
                        key={subM.linkText}
                        selected={isActive}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => {
                          if (subM.isExternalLink) {
                            handleExternalNavigation(subM.externalUrl);
                          } else {
                            handleInternalNavigation(subM.link);
                          }
                        }}
                        sx={{
                          py: '6px',
                          backgroundColor: theme.palette.nav.subBackground,
                          '&:hover': { backgroundColor: theme.palette.nav.subHover },
                          transition: 'background-color 0.2s ease',
                          ...activeItemSx,
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            color: theme.palette.nav.text,
                            minWidth: '32px',
                          }}
                        >
                          {subM.icon}
                        </ListItemIcon>
                        <ListItemText
                          primary={subM.linkText}
                          sx={{ span: { fontSize: '1em' } }}
                        />
                        {subM.isExternalLink && (
                          <OpenInNewIcon
                            fontSize="inherit"
                            sx={{ opacity: 0.6, ml: 0.5 }}
                          />
                        )}
                      </ListItemButton>
                    );
                  })}
                </List>
              </Popover>
            </React.Fragment>
          );
        })}
      </List>
    );
  }

  // ---------------------------------------------------------------------------
  // Render — expanded (normal) mode
  // ---------------------------------------------------------------------------

  const visibleExpandedMenus = regMenuJson.filter((m) => m.isVisible);

  return (
    <List disablePadding>
      {visibleExpandedMenus.map((menu, idx) => (
        <React.Fragment key={menu.text}>
          {idx > 0 && (
            <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mx: 1.5, my: 0.5 }} />
          )}
          <ListItem
            sx={{
              '& .MuiButtonBase-root': {
                px: 1.25,
                py: 0.5,
                transition: 'background-color 0.3s ease',
              },
              '& :hover': {
                backgroundColor: theme.palette.nav.itemHover,
              },
            }}
            disablePadding
          >
            <ListItemButton onClick={() => handleMenuClick(menu.idx)}>
                <ListItemIcon
                  sx={{ color: theme.palette.nav.text, minWidth: '36px' }}
                >
                  {menu.icon}
                </ListItemIcon>
                <ListItemText
                  primary={menu.text}
                  sx={{ span: { fontWeight: 'bold', fontSize: '1.1em' } }}
                />
                {menu.menuOpen ? <ExpandLess /> : <ExpandMore />}
              </ListItemButton>
            </ListItem>

          <Collapse in={menu.menuOpen} timeout="auto" unmountOnExit>
              {menu.submenu.map((subM) => {
                if (!subM.isVisible) return null;

                // Active only for internal items whose path matches the URL.
                const isActive =
                  !subM.isExternalLink &&
                  location.pathname === subM.link;

                return (
                  <List
                    key={subM.linkText}
                    component="div"
                    disablePadding
                  >
                    <ListItemButton
                      sx={{
                        pl: 4,
                        py: 0.5,
                        backgroundColor: theme.palette.nav.subBackground,
                        transition: 'background-color 0.3s ease',
                        '&:hover': { backgroundColor: theme.palette.nav.subHover },
                        ...activeItemSx,
                      }}
                      selected={isActive}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => {
                        if (subM.isExternalLink) {
                          handleExternalNavigation(subM.externalUrl);
                        } else {
                          handleInternalNavigation(subM.link);
                        }
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          color: theme.palette.nav.text,
                          minWidth: '32px',
                        }}
                      >
                        {subM.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={subM.linkText}
                        sx={{ span: { fontSize: '1em' } }}
                      />
                      {/* Visual hint that this item opens outside the app */}
                      {subM.isExternalLink && (
                        <OpenInNewIcon
                          fontSize="inherit"
                          sx={{ opacity: 0.6, ml: 0.5 }}
                        />
                      )}
                    </ListItemButton>
                  </List>
                );
              })}
            </Collapse>
        </React.Fragment>
      ))}
    </List>
  );
};

export default NavBarListItem;
