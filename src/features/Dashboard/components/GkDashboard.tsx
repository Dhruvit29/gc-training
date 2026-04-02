import { useState } from 'react';
import { Box, Grid2, Typography } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import SchoolIcon from '@mui/icons-material/School';
import AssessmentIcon from '@mui/icons-material/Assessment';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { useSelector } from 'react-redux';
import { getUserProfile } from '../../../redux/userSlice';
import { PATHS } from '../../../router/paths';
import { SCHEDULE_LINK } from '../../../api/config/constants';
import { Team } from '../../../common/types/types';
import ClassSelector from '../../../common/components/Filters/ClassSelector';
import KpiCard from './KpiCard';
import QuickAccessPanel from './QuickAccessPanel';
import ClassMetricsPanel from './ClassMetricsPanel';
import StudentGradeTable from './StudentGradeTable';
import useClassStats from '../hooks/useClassStats';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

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

interface UserProfile {
  displayName?: string;
  userCenters?: { centerName: string }[];
}

const GkDashboard = () => {
  const profile = useSelector(getUserProfile) as UserProfile;
  const displayName = profile?.displayName ?? 'Welcome';
  const centerName = profile?.userCenters?.[0]?.centerName;

  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);

  // ── Data fetching ──────────────────────────────────────────────────────────

  const {
    fallAttendancePct,
    fallGradesPct,
    springAttendancePct,
    springGradesPct,
    examPending,
    tableData,
    isLoading,
  } = useClassStats(selectedTeam?.id ?? null);

  // ── Quick Access tiles ─────────────────────────────────────────────────────

  const quickAccessTiles = [
    { label: 'Attendance', icon: <CheckCircleOutlineIcon />, to: PATHS.CLASSES_ATTENDANCE },
    { label: 'Grades', icon: <SchoolIcon />, to: PATHS.CLASSES_GRADES },
    { label: 'Reports', icon: <AssessmentIcon />, to: PATHS.REPORTS_ATTENDANCE },
    { label: 'Schedule', icon: <CalendarMonthIcon />, external: SCHEDULE_LINK },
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
          {centerName && (
            <> &nbsp;·&nbsp; <strong>{centerName}</strong></>
          )}
        </Typography>
      </Box>

      {/* Quick Access */}
      <Box sx={{ mb: 3 }}>
        <QuickAccessPanel tiles={quickAccessTiles} />
      </Box>

      {/* Class Selector */}
      <Box sx={{ mb: 3 }}>
        <ClassSelector onClassChange={setSelectedTeam} autoSelectFirst />
      </Box>

      {/* KPI Cards — semester split (Fall + Spring, 2 per semester) */}
      <Grid2 container spacing={2} sx={{ mb: 3 }}>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Fall Attendance"
            value={isLoading ? '—' : `${fallAttendancePct}%`}
            accentColor="primary"
            loading={isLoading}
            to={PATHS.CLASSES_ATTENDANCE}
            state={{ classId: selectedTeam?.id }}
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Fall Grades Filled"
            value={isLoading ? '—' : `${fallGradesPct}%`}
            accentColor="success"
            loading={isLoading}
            to={PATHS.CLASSES_GRADES}
            state={{ classId: selectedTeam?.id }}
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Spring Attendance"
            value={isLoading ? '—' : `${springAttendancePct}%`}
            accentColor="primary"
            loading={isLoading}
            to={PATHS.CLASSES_ATTENDANCE}
            state={{ classId: selectedTeam?.id }}
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Spring Grades Filled"
            value={isLoading ? '—' : `${springGradesPct}%`}
            accentColor="success"
            loading={isLoading}
            to={PATHS.CLASSES_GRADES}
            state={{ classId: selectedTeam?.id }}
          />
        </Grid2>
      </Grid2>

      {/* Class metrics panel — class info + gauges + exam pending */}
      {selectedTeam && (
        <Box sx={{ mb: 3 }}>
          <ClassMetricsPanel
            classInfo={{
              className: selectedTeam.displayName,
              registeredStudents: tableData.length,
            }}
            attendancePercent={Math.round((fallAttendancePct + springAttendancePct) / 2)}
            avgScorePercent={Math.round((fallGradesPct + springGradesPct) / 2)}
            examPending={examPending}
          />
        </Box>
      )}

      {/* Student grading overview table */}
      {selectedTeam && (
        <StudentGradeTable data={tableData} />
      )}
    </Box>
  );
};

export default GkDashboard;
