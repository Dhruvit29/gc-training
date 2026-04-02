import { useMemo } from 'react';
import { Box, Grid2, LinearProgress, Paper, Typography, useTheme } from '@mui/material';
import dayjs from 'dayjs';
import PieChart from '../../../../common/components/Chart/PieChart/PieChart';
import CirclePackingChart, {
  CirclePackingDatum,
} from '../../../../common/components/Chart/CirclePackingChart';
import BarChart from '../../../../common/components/Chart/BarChart/BarChart';
import CircleIndicators from '../StatusIndicators/CircleIndicators';
import { ComputedDatum } from '@nivo/circle-packing';
import { TicketDetails } from '../../../../common/types/ticket';
import { useTicketStats } from '../hooks/useTickets';

// ---------------------------------------------------------------------------
// KPI stat card
// ---------------------------------------------------------------------------

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  color: string;
}

const KpiCard = ({ title, value, subtitle, color }: KpiCardProps) => (
  <Paper
    elevation={2}
    sx={{
      p: { xs: 1.5, sm: 2 },
      borderTop: `3px solid ${color}`,
    }}
  >
    <Typography
      variant="caption"
      color="text.secondary"
      fontWeight={600}
      sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
      display="block"
    >
      {title}
    </Typography>
    <Typography variant="h4" fontWeight={700} color={color} mt={0.5} lineHeight={1.1}>
      {value}
    </Typography>
    {subtitle && (
      <Typography variant="caption" color="text.secondary">
        {subtitle}
      </Typography>
    )}
  </Paper>
);

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const TicketTracker = ({ vTickets }: { vTickets: TicketDetails[] }) => {
  const { data: stats } = useTicketStats();
  const theme = useTheme();
  const tertiary = theme.palette.tertiary?.main || '#1976d2';

  // ---------------------------------------------------------------------------
  // UX20 — KPI computations (client-side, from full ticket list)
  // ---------------------------------------------------------------------------

  const kpis = useMemo(() => {
    const resolved = vTickets.filter(
      (t) =>
        (t.status === 'DONE' || t.status === 'CLOSED') &&
        t.createdDate &&
        (t.updatedDate ?? t.revisionDate)
    );

    // SLA compliance: resolved tickets with a dueDate that were resolved on or before it
    const slaResolved = resolved.filter((t) => t.dueDate);
    const slaCompliant = slaResolved.filter((t) =>
      dayjs(t.updatedDate ?? t.revisionDate).isBefore(dayjs(t.dueDate).add(1, 'day'))
    );
    const slaRate =
      slaResolved.length > 0
        ? Math.round((slaCompliant.length / slaResolved.length) * 100)
        : null;

    const weekStart = dayjs().startOf('week');
    const newThisWeek = vTickets.filter(
      (t) => t.createdDate && dayjs(t.createdDate).isAfter(weekStart)
    ).length;

    return { slaRate, newThisWeek };
  }, [vTickets]);

  // ---------------------------------------------------------------------------
  // Department breakdown chart data (from server stats)
  // ---------------------------------------------------------------------------

  const deptChartData = useMemo(() => {
    if (!stats?.ticketsByDepartment) return [];
    return Object.entries(stats.ticketsByDepartment)
      .sort(([, a], [, b]) => b - a)
      .map(([dept, count]) => ({ dept, Tickets: count }));
  }, [stats]);

  // ---------------------------------------------------------------------------
  // UX20 — Tickets per week (last 8 weeks)
  // ---------------------------------------------------------------------------

  const weeklyData = useMemo(() => {
    const weeks: { week: string; Tickets: number }[] = [];
    for (let i = 7; i >= 0; i--) {
      const weekStart = dayjs().subtract(i, 'week').startOf('week');
      const weekEnd = weekStart.endOf('week');
      const count = vTickets.filter((t) => {
        if (!t.createdDate) return false;
        const d = dayjs(t.createdDate);
        return (
          (d.isAfter(weekStart) || d.isSame(weekStart, 'day')) &&
          d.isBefore(weekEnd.add(1, 'ms'))
        );
      }).length;
      weeks.push({ week: weekStart.format('MMM D'), Tickets: count });
    }
    return weeks;
  }, [vTickets]);

  // ---------------------------------------------------------------------------
  // UX20 — Top 5 requesters
  // ---------------------------------------------------------------------------

  const topRequesters = useMemo(() => {
    const counts: Record<string, number> = {};
    vTickets.forEach((t) => {
      const name = t.requesterName ?? 'Unknown';
      counts[name] = (counts[name] ?? 0) + 1;
    });
    const sorted = Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5);
    const max = sorted[0]?.[1] ?? 1;
    return sorted.map(([name, count]) => ({ name, count, pct: Math.round((count / max) * 100) }));
  }, [vTickets]);

  // ---------------------------------------------------------------------------
  // Existing chart data
  // ---------------------------------------------------------------------------

  const processTopicData = () => {
    const topicCounts: { [key: string]: number } = {};
    vTickets.forEach((ticket) => {
      const topic = ticket.topicName || 'Other';
      topicCounts[topic] = (topicCounts[topic] || 0) + 1;
    });
    return {
      name: 'Topics',
      children: Object.entries(topicCounts).map(([name, value]) => ({
        name,
        value,
      })),
    };
  };
  const taskData = processTopicData();

  const colors = ['#e8c1a0', '#f47560', '#f1e15b', '#e8a838', '#61cdbb'];
  const createColorMap = () => {
    const uniqueTopics = [
      ...new Set(vTickets.map((ticket) => ticket.topicName || 'Other')),
    ];
    uniqueTopics.sort();
    const colorMap: { [key: string]: string } = {};
    uniqueTopics.forEach((topic, index) => {
      colorMap[topic] = colors[index % colors.length];
    });
    return colorMap;
  };
  const colorMap = createColorMap();

  const processStatusData = () => {
    const statusCounts = {
      New: 0,
      Open: 0,
      Done: 0,
      Closed: 0,
      Cancelled: 0,
    };

    vTickets.forEach((ticket) => {
      const status = ticket.status;
      if (status === 'NEW') {
        statusCounts.New++;
      } else if (status === 'OPEN' || status === 'IN_PROGRESS') {
        statusCounts.Open++;
      } else if (status === 'DONE') {
        statusCounts.Done++;
      } else if (status === 'CLOSED') {
        statusCounts.Closed++;
      } else if (status === 'CANCELLED') {
        statusCounts.Cancelled++;
      }
    });

    return Object.entries(statusCounts).map(([key, value]) => ({
      id: key,
      label: key,
      value,
    }));
  };
  const ticketStatusData = processStatusData();

  const newCount = vTickets.filter((t) => t.status === 'NEW').length;
  const openCount = vTickets.filter(
    (t) => t.status === 'OPEN' || t.status === 'IN_PROGRESS'
  ).length;
  const closedCount = vTickets.filter(
    (t) => t.status === 'DONE' || t.status === 'CLOSED' || t.status === 'CANCELLED'
  ).length;

  const ticketColors = {
    New: '#FBC02D',
    Open: '#F5704A',
    Done: '#4caf50',
    Closed: '#388E3C',
    Cancelled: '#E53935',
  } as const;

  const customTooltip = (datum: ComputedDatum<CirclePackingDatum>) => {
    const total = taskData.children.reduce(
      (sum, child) => sum + child.value,
      0
    );
    const percent =
      total > 0 ? (((datum.data.value || 0) / total) * 100).toFixed(1) : '0';
    return (
      <div
        style={{
          background: 'white',
          padding: '10px 14px',
          border: `2px solid ${datum.color}`,
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          color: '#333',
          fontSize: '14px',
          fontFamily: 'Arial, sans-serif',
          whiteSpace: 'nowrap',
          maxWidth: '300px',
        }}
      >
        <div style={{ marginBottom: '6px', fontWeight: 600 }}>{datum.id}</div>
        <div>
          <strong>{datum.value} inquiries</strong>
        </div>
        <div>
          <strong>{percent}%</strong>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* KPI summary cards — 2 cols on mobile, 4 on sm, 8 on md+ */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)', md: 'repeat(8, 1fr)' }, gap: 2, mb: 3 }}>
        <KpiCard
          title="Total Tickets"
          value={stats ? String(stats.totalTickets) : '—'}
          color="#F5704A"
        />
        <KpiCard
          title="Open"
          value={stats ? String(stats.openTickets) : '—'}
          subtitle="not yet resolved"
          color={tertiary}
        />
        <KpiCard
          title="Unassigned"
          value={stats ? String(stats.unassignedTickets) : '—'}
          subtitle="needs assignment"
          color="#e65100"
        />
        <KpiCard
          title="Overdue"
          value={stats ? String(stats.overdueTickets) : '—'}
          subtitle="past due date"
          color="#c62828"
        />
        <KpiCard
          title="Avg. Resolution"
          value={
            stats?.averageTimeToClose != null
              ? `${Math.round(stats.averageTimeToClose)}h`
              : '—'
          }
          subtitle={stats?.averageTimeToClose != null ? 'hours to close' : 'no closed tickets'}
          color="#6a1b9a"
        />
        <KpiCard
          title="SLA Compliance"
          value={kpis.slaRate !== null ? `${kpis.slaRate}%` : '—'}
          subtitle={kpis.slaRate !== null ? 'resolved on time' : 'no due dates set'}
          color="#2e7d32"
        />
        <KpiCard
          title="New This Week"
          value={String(kpis.newThisWeek)}
          subtitle="tickets created"
          color="#FBC02D"
        />
        <KpiCard
          title="Activity (24h)"
          value={stats ? String(stats.ticketsCreatedLast24Hours) : '—'}
          subtitle={
            stats
              ? `${stats.ticketsUpdatedLast24Hours} updated`
              : undefined
          }
          color="#00838f"
        />
      </Box>

      <Grid2 container spacing={2}>
        <Grid2 size={{ xs: 12 }}>
          <CircleIndicators
            newCount={newCount}
            openCount={openCount}
            closedCount={closedCount}
          />
        </Grid2>

        <Grid2 size={{ xs: 12, md: 6 }}>
          <PieChart
            chartData={ticketStatusData}
            colors={ticketColors}
            filterKey="ticketStatus"
          />
        </Grid2>

        <Grid2 size={{ xs: 12, md: 6 }}>
          <CirclePackingChart
            data={taskData}
            height={250}
            colorMap={colorMap}
            rootColor="#97e3d5"
            tooltip={customTooltip}
          />
        </Grid2>

        {/* UX20 — Tickets per week */}
        <Grid2 size={{ xs: 12, md: 7 }}>
          <Paper elevation={1} sx={{ p: 2 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={1} color="text.secondary">
              TICKETS PER WEEK (LAST 8 WEEKS)
            </Typography>
            <Box height={240}>
              <BarChart
                chartData={weeklyData}
                customKeys={["Tickets"]}
                customIndexBy="week"
                customBottomLegend="Week starting"
                customLeftLegend="Tickets"
                colorMap={{ Tickets: '#F5704A' }}
              />
            </Box>
          </Paper>
        </Grid2>

        {/* UX20 — Top requesters */}
        <Grid2 size={{ xs: 12, md: 5 }}>
          <Paper elevation={1} sx={{ p: 2, height: '100%' }}>
            <Typography variant="subtitle2" fontWeight={700} mb={2} color="text.secondary">
              TOP REQUESTERS
            </Typography>
            {topRequesters.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No data
              </Typography>
            ) : (
              <Box display="flex" flexDirection="column" gap={1.5}>
                {topRequesters.map(({ name, count, pct }, i) => (
                  <Box key={name}>
                    <Box display="flex" justifyContent="space-between" mb={0.25}>
                      <Typography variant="body2" noWrap sx={{ maxWidth: '70%' }}>
                        {i + 1}. {name}
                      </Typography>
                      <Typography variant="body2" fontWeight={700} color="text.secondary">
                        {count}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={pct}
                      sx={{
                        height: 6,
                        borderRadius: 3,
                        bgcolor: 'rgba(0,0,0,0.06)',
                        '& .MuiLinearProgress-bar': { bgcolor: '#F5704A', borderRadius: 3 },
                      }}
                    />
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Grid2>

        {/* Department breakdown — from server stats */}
        {deptChartData.length > 0 && (
          <Grid2 size={{ xs: 12 }}>
            <Paper elevation={1} sx={{ p: 2 }}>
              <Typography variant="subtitle2" fontWeight={700} mb={1} color="text.secondary">
                TICKETS BY DEPARTMENT
              </Typography>
              <Box height={200}>
                <BarChart
                  chartData={deptChartData}
                  customKeys={['Tickets']}
                  customIndexBy="dept"
                  customBottomLegend="Department"
                  customLeftLegend="Tickets"
                  colorMap={{ Tickets: tertiary }}
                />
              </Box>
            </Paper>
          </Grid2>
        )}
      </Grid2>
    </>
  );
};

export default TicketTracker;
