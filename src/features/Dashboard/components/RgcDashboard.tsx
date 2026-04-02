import { useState } from 'react';
import { Box, Grid2, Typography } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import SchoolIcon from '@mui/icons-material/School';
import AssessmentIcon from '@mui/icons-material/Assessment';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import SettingsIcon from '@mui/icons-material/Settings';
import { useSelector } from 'react-redux';
import { getUserProfile } from '../../../redux/userSlice';
import { PATHS } from '../../../router/paths';
import { Team } from '../../../common/types/types';
import ClassSelector from '../../../common/components/Filters/ClassSelector';
import KpiCard from './KpiCard';
import QuickAccessPanel from './QuickAccessPanel';
import ClassMetricsPanel from './ClassMetricsPanel';
import StudentGradeTable from './StudentGradeTable';
import CenterPerformanceTable from './CenterPerformanceTable';
import useClassStats from '../hooks/useClassStats';
import useRegionSummary from '../hooks/useRegionSummary';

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
  userRegions?: { regionId: number; regionName: string }[];
}

const RgcDashboard = () => {
  const profile = useSelector(getUserProfile) as UserProfile;
  const displayName = profile?.displayName ?? 'Welcome';
  const userRegion = profile?.userRegions?.[0];
  const regionId = userRegion?.regionId ?? null;
  const regionName = userRegion?.regionName;

  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);

  // ── Data fetching ──────────────────────────────────────────────────────────

  const {
    fallAttendancePct,
    fallGradesPct,
    springAttendancePct,
    springGradesPct,
    examPending,
    tableData,
    isLoading: classLoading,
  } = useClassStats(selectedTeam?.id ?? null);

  const {
    totalRegistrations,
    totalCenters,
    avgAttendancePct,
    avgGradePct,
    summary,
    isLoading: regionLoading,
  } = useRegionSummary(regionId);

  // ── Quick Access tiles ─────────────────────────────────────────────────────

  const quickAccessTiles = [
    { label: 'Attendance', icon: <CheckCircleOutlineIcon />, to: PATHS.CLASSES_ATTENDANCE },
    { label: 'Grades', icon: <SchoolIcon />, to: PATHS.CLASSES_GRADES },
    { label: 'Registration', icon: <HowToRegIcon />, to: PATHS.REGISTRATION },
    { label: 'Reports', icon: <AssessmentIcon />, to: PATHS.REPORTS_ATTENDANCE },
    { label: 'Settings', icon: <SettingsIcon />, to: PATHS.SETTINGS },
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
          {regionName && (
            <> &nbsp;·&nbsp; <strong>{regionName}</strong></>
          )}
        </Typography>
      </Box>

      {/* Quick Access */}
      <Box sx={{ mb: 3 }}>
        <QuickAccessPanel tiles={quickAccessTiles} />
      </Box>

      {/* ── Class section (same as GK / GC view) ──────────────────────────── */}

      <Box sx={{ mb: 3 }}>
        <ClassSelector onClassChange={setSelectedTeam} autoSelectFirst />
      </Box>

      {/* Semester-split KPI cards */}
      <Grid2 container spacing={2} sx={{ mb: 3 }}>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Fall Attendance"
            value={classLoading ? '—' : `${fallAttendancePct}%`}
            accentColor="primary"
            loading={classLoading}
            to={PATHS.CLASSES_ATTENDANCE}
            state={{ classId: selectedTeam?.id }}
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Fall Grades Filled"
            value={classLoading ? '—' : `${fallGradesPct}%`}
            accentColor="success"
            loading={classLoading}
            to={PATHS.CLASSES_GRADES}
            state={{ classId: selectedTeam?.id }}
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Spring Attendance"
            value={classLoading ? '—' : `${springAttendancePct}%`}
            accentColor="primary"
            loading={classLoading}
            to={PATHS.CLASSES_ATTENDANCE}
            state={{ classId: selectedTeam?.id }}
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Spring Grades Filled"
            value={classLoading ? '—' : `${springGradesPct}%`}
            accentColor="success"
            loading={classLoading}
            to={PATHS.CLASSES_GRADES}
            state={{ classId: selectedTeam?.id }}
          />
        </Grid2>
      </Grid2>

      {/* Class metrics panel */}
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

      {/* Student grade table */}
      {selectedTeam && (
        <Box sx={{ mb: 4 }}>
          <StudentGradeTable data={tableData} />
        </Box>
      )}

      {/* ── Region-level section ─────────────────────────────────────────── */}

      <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
        Region Overview
      </Typography>

      {/* Region KPI cards */}
      <Grid2 container spacing={2} sx={{ mb: 3 }}>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Total Registrations"
            value={regionLoading ? '—' : totalRegistrations}
            accentColor="primary"
            loading={regionLoading}
            to={PATHS.REGISTRATION}
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Active Centers"
            value={regionLoading ? '—' : totalCenters}
            accentColor="primary"
            loading={regionLoading}
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Attendance Rate"
            value={regionLoading ? '—' : `${avgAttendancePct}%`}
            accentColor="success"
            loading={regionLoading}
            to={PATHS.CLASSES_ATTENDANCE}
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Grade Completion"
            value={regionLoading ? '—' : `${avgGradePct}%`}
            accentColor="warning"
            loading={regionLoading}
            to={PATHS.CLASSES_GRADES}
          />
        </Grid2>
      </Grid2>

      {/* Center performance table */}
      {summary && summary.centers.length > 0 && (
        <CenterPerformanceTable rows={summary.centers} />
      )}
    </Box>
  );
};

export default RgcDashboard;
