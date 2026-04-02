import {
  Box,
  Divider,
  Grid2,
  Link,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';
import SettingsIcon from '@mui/icons-material/Settings';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { fetchTicketStats, fetchTicketStatsByDepartment } from '../../../api/tickets/ticketStatsApi';
import { fetchMyTickets } from '../../../api/tickets/ticketsApi';
import { fetchMyTicketStats } from '../../../api/dashboard/dashboardApi';
import { getUserProfile } from '../../../redux/userSlice';
import { PATHS } from '../../../router/paths';
import useUserRole from '../../../common/hooks/useUserRole';
import KpiCard from './KpiCard';
import QuickAccessPanel from './QuickAccessPanel';
import { TicketStatus } from '../../../common/types/enums';
import { GcStatusBadge, GcPriorityBadge } from '../../../common/components/Badges';
import GcEmptyState from '../../../common/components/GcEmptyState';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const OPEN_STATUSES: TicketStatus[] = ['NEW', 'OPEN', 'IN_PROGRESS'];

const STATUS_LABEL_MAP: Record<string, string> = {
  NEW: 'New',
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
  CLOSED: 'Closed',
  CANCELLED: 'Cancelled',
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const formatDate = (dateStr?: string | null) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const todayLabel = () =>
  new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { isGcAdmin, department, userId } = useUserRole();
  const profile = useSelector(getUserProfile) as { displayName?: string };
  const displayName = profile?.displayName ?? 'Welcome';

  // ── Data fetching ──────────────────────────────────────────────────────────

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['ticket-stats', isGcAdmin ? department : 'all'],
    queryFn: () =>
      isGcAdmin && department
        ? fetchTicketStatsByDepartment(department)
        : fetchTicketStats(),
  });

  const { data: myStats, isLoading: myStatsLoading } = useQuery({
    queryKey: ['my-ticket-stats'],
    queryFn: fetchMyTicketStats,
  });

  const { data: myTickets = [], isLoading: ticketsLoading } = useQuery({
    queryKey: ['my-tickets'],
    queryFn: fetchMyTickets,
  });

  const openMyTickets = myTickets.filter((t) =>
    OPEN_STATUSES.includes(t.status as TicketStatus)
  );

  // Delta trend: resolved this 30 days vs previous 30 days
  const resolvedDelta =
    (stats?.ticketsResolvedLast30Days ?? 0) -
    (stats?.ticketsResolvedPrevious30Days ?? 0);

  // ── Quick Access tiles ─────────────────────────────────────────────────────

  const quickAccessTiles = [
    { label: 'Tickets', icon: <ConfirmationNumberIcon />, to: PATHS.TICKETS },
    { label: 'Settings', icon: <SettingsIcon />, to: PATHS.SETTINGS },
    { label: 'Karyakars', icon: <PeopleAltIcon />, to: PATHS.SETTINGS_KARYAKARS },
    { label: 'Reports', icon: <AssessmentIcon />, to: PATHS.REPORTS_ATTENDANCE },
  ];

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1200, mx: 'auto' }}>

      {/* Welcome header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>
          Welcome back, {displayName}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {todayLabel()}
          {isGcAdmin && department && (
            <> &nbsp;·&nbsp; <strong>{department}</strong> department</>
          )}
        </Typography>
      </Box>

      {/* Quick Access */}
      <Box sx={{ mb: 3 }}>
        <QuickAccessPanel tiles={quickAccessTiles} />
      </Box>

      {/* KPI Cards */}
      <Grid2 container spacing={2} sx={{ mb: 3 }}>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Total Open Tickets"
            value={statsLoading ? '—' : (stats?.openTickets ?? 0)}
            accentColor="error"
            loading={statsLoading}
            to={PATHS.TICKETS}
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Unassigned Tickets"
            value={statsLoading ? '—' : (stats?.unassignedTickets ?? 0)}
            accentColor="warning"
            loading={statsLoading}
            to={PATHS.TICKETS}
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Assigned to Me"
            value={myStatsLoading ? '—' : (myStats?.openTickets ?? 0)}
            accentColor="primary"
            loading={myStatsLoading}
            to={PATHS.TICKETS}
            state={{ assigneeUserId: userId }}
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Resolved (Last 30 Days)"
            value={statsLoading ? '—' : (stats?.ticketsResolvedLast30Days ?? 0)}
            accentColor="success"
            trend={{ value: resolvedDelta, label: 'vs prev 30d' }}
            loading={statsLoading}
            to={PATHS.TICKETS}
          />
        </Grid2>
      </Grid2>

      {/* My Open Tickets compact table */}
      <Paper elevation={2} sx={{ borderRadius: 2 }}>
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: 2, pt: 2, pb: 1 }}
        >
          <Typography variant="h6" fontWeight={600}>
            My Open Tickets
          </Typography>
          <Link
            component="button"
            variant="body2"
            underline="hover"
            onClick={() => navigate(PATHS.TICKETS, { state: { assigneeUserId: userId } })}
            sx={{ cursor: 'pointer' }}
          >
            View all
          </Link>
        </Box>
        <Divider />

        {ticketsLoading ? (
          <Box sx={{ px: 2, py: 1.5 }}>
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={40} sx={{ mb: 0.5 }} />
            ))}
          </Box>
        ) : openMyTickets.length === 0 ? (
          <GcEmptyState
            title="No open tickets"
            message="You have no open tickets assigned to you."
          />
        ) : (
          <Box sx={{ overflow: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Ticket #</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Subject</TableCell>
                  <TableCell sx={{ fontWeight: 600, display: { xs: 'none', sm: 'table-cell' } }}>
                    Priority
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 600, display: { xs: 'none', sm: 'table-cell' } }}>
                    Last Updated
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {openMyTickets.slice(0, 10).map((ticket) => (
                  <TableRow
                    key={ticket.ticketId}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() =>
                      navigate(PATHS.TICKETS, {
                        state: { ticketNumber: ticket.ticketNumber },
                      })
                    }
                  >
                    <TableCell>
                      <Typography variant="body2" fontWeight={500} color="primary">
                        {ticket.ticketNumber}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          maxWidth: { xs: 140, sm: 280 },
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {ticket.title}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                      {ticket.priority ? (
                        <GcPriorityBadge priority={ticket.priority} showLabel />
                      ) : (
                        <Typography variant="body2" color="text.secondary">—</Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <GcStatusBadge
                        status={ticket.status ?? ''}
                        labelMap={STATUS_LABEL_MAP}
                      />
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                      <Typography variant="body2" color="text.secondary">
                        {formatDate(ticket.updatedDate ?? ticket.revisionDate)}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default AdminDashboard;
