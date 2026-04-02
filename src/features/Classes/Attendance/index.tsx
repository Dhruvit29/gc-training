import Title from '../../../common/components/Title';
import GcPageContainer from '../../../common/components/GcPageContainer';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs, { Dayjs } from 'dayjs';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';

import {
  Alert,
  Divider,
  FormControl,
  FormHelperText,
  Grid2,
  InputLabel,
  Link,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  LinearProgress,
  Typography,
} from '@mui/material';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import UpdateIcon from '@mui/icons-material/Update';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelIcon from '@mui/icons-material/Cancel';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';

import React, { useCallback, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  fetchStudentAttendanceByTeams,
  fetchStudentsByTeams,
  saveAttendance,
  updateAttendanceDate,
} from '../../../api/attendance/attendanceApi';
import {
  StudentAttendance,
  TeamAttendance,
  TeamStudent,
} from '../../../common/types/types';
import { DatePicker } from '@mui/x-date-pickers';
import {
  getAttendanceStatusByUserIdAndClassNum,
  getLastPendingAttendance,
  getFilteredStudents,
  getTeamAttendanceByClassNum,
} from './util/attendanceUtil';
import { SCHEDULE_LINK } from '../../../api/config/constants';
import ClassSelector from '../../../common/components/Filters/ClassSelector';
import GcTooltip from '../../../common/components/Tooltip';
import { useSnackbar } from '../../../common/components/SnackbarProvider';
import { useSelector } from 'react-redux';
import { getUserProfile } from '../../../redux/userSlice';

const FALL_CLASSES = 15;

const getTermClassLabel = (classNum: number): string => {
  if (classNum <= FALL_CLASSES) return `Fall Class ${classNum}`;
  return `Spring Class ${classNum - FALL_CLASSES}`;
};

// Feature flag: set to true to re-enable Fall attendance updates for all users.
// When false, only users with privileged roles (FALL_ATTENDANCE_PRIVILEGED_ROLES) can edit Fall attendance.
const FALL_ATTENDANCE_ENABLED = false;
const FALL_ATTENDANCE_PRIVILEGED_ROLES = ['rgc', 'it-admin', 'gc-admin'];

const Attendance: React.FC = () => {

  const location = useLocation();
  const initialClassId = (location.state as { classId?: number } | null)?.classId;
  const [searchText, setSearchText] = useState('');
  const [teamStudents, setTeamStudents] = useState<TeamStudent[]>([]);
  const [teamAttendance, setTeamAttendance] = useState<TeamAttendance[]>([]);
  const [selectedTeam, setSelectedTeam] = useState(0);
  const [classNum, setClassNum] = useState(0);
  const [className, setClassName] = useState('');
  const [classDate, setClassDate] = useState('');
  const [disableClassDate, setDisableClassDate] = useState(false);
  const [classDateError, setClassDateError] = useState(false);
  const [classDateErrorText, setClassDateErrorText] = useState('');
  const [showCalendar, setShowCalendar] = useState(false);
  const [attendanceStatusText, setAttendanceStatusText] = useState('');
  const [usedDates, setUsedDates] = useState<Dayjs[]>([]);
  const [openModal, setOpenModal] = useState(false);
  const [modalDate, setModalDate] = useState('');
  const [completedTeamAttendances, setCompletedTeamAttendances] = useState(0);
  const [nextClassNum, setNextClassNum] = useState(0);
  const [loading, setLoading] = useState(false);
  const { showSnackbar } = useSnackbar();

  const [term, setTerm] = useState<'Fall' | 'Spring' | ''>('');

  const userProfile = useSelector(getUserProfile);
  const canEditFall =
    FALL_ATTENDANCE_ENABLED ||
    FALL_ATTENDANCE_PRIVILEGED_ROLES.some((role) =>
      (userProfile?.roles ?? []).includes(role),
    );
  const isFallLocked = term === 'Fall' && !canEditFall;

  const handleChangeTeam = useCallback(async (teamID: number) => {
    setSelectedTeam(teamID);
    setClassNum(0);
    setClassDate('');
    setUsedDates([]);
    setAttendanceStatusText('');
    setDisableClassDate(true);
    setShowCalendar(true);
    setTeamAttendance([]);
    setCompletedTeamAttendances(0);
    setLoading(true);
    try {
      const students = await fetchStudentsByTeams(teamID);
      const filteredStudents = getFilteredStudents(students);
      setTeamStudents(filteredStudents);

      const raw = await fetchStudentAttendanceByTeams(teamID);
      const mappedAttendances: TeamAttendance[] = raw.map(
        (item: any): TeamAttendance => ({
          teamId: item.teamId,
          classNum: item.classNum,
          classDate: new Date(item.classDate),
          attendanceStatus: item.attendanceStatus.map(
            (status: any): StudentAttendance => ({
              bkId: status.bkId,
              displayName: status.displayName,
              isPresent: status.isPresent,
              userId: status.userId,
            }),
          ),
        }),
      );
      setTeamAttendance(mappedAttendances);
      const pendingAttendance: TeamAttendance | null = getLastPendingAttendance(
        mappedAttendances,
        filteredStudents.length,
      );

      // Set next class number to disable future classes,
      // allow user to fill attendance for 1 class at a time
      if (mappedAttendances.length > 0) {
        const dates = mappedAttendances.map((a) =>
          dayjs(a.classDate).startOf('day'),
        );
        setUsedDates(dates);
        let completedAttendances = 0;
        mappedAttendances.forEach((ta) => {
          if (ta.attendanceStatus.length === filteredStudents.length) {
            completedAttendances = completedAttendances + 1;
          }
        });
        const next = pendingAttendance
          ? pendingAttendance.classNum
          : completedAttendances + 1;
        setNextClassNum(next);
        const termToSet = next <= 15 ? 'Fall' : 'Spring';
        setTerm(termToSet);
        if (!pendingAttendance) {
          setClassNum(next);
          setClassDate('');
          setDisableClassDate(false);
        }
      } else {
        setNextClassNum(1);
        setClassNum(1);
        setTerm('Fall');
        setClassDate('');
        setDisableClassDate(false);
      }

      if (pendingAttendance) {
        setClassDate(pendingAttendance.classDate.toString());
        setClassNum(pendingAttendance.classNum);
        setAttendanceStatusText(
          'Please complete the pending attendance for ' +
            getTermClassLabel(pendingAttendance.classNum),
        );
        setNextClassNum(pendingAttendance.classNum);
        setCompletedTeamAttendances(pendingAttendance.attendanceStatus.length);
      } else {
        setAttendanceStatusText('');
      }
    } catch (error) {
      console.error('Error fetching team students: ', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const setUserTeamOption = useCallback((value) => {
    if (value) {
      setClassName(value.description);
      handleChangeTeam(value.id);
    } else setShowCalendar(false);
  }, [handleChangeTeam]);

  const exportAttendanceCSV = () => {
    if (!teamStudents?.length) return;

    const SPRING_CLASSES = 15;

    // Build Fall header columns: Fall 1, Fall 2, … Fall 15
    const fallHeaders = Array.from(
      { length: FALL_CLASSES },
      (_, i) => `Fall ${i + 1}`,
    );
    // Build Spring header columns: Spring 1, Spring 2, … Spring 15
    const springHeaders = Array.from(
      { length: SPRING_CLASSES },
      (_, i) => `Spring ${i + 1}`,
    );

    const headers = [
      'BKID',
      'Name',
      'Role',
      ...fallHeaders,
      ...springHeaders,
    ];

    // Pre-index attendance by classNum → userId for O(1) lookups
    const attendanceMap = new Map<string, number>();
    teamAttendance.forEach((ta) => {
      ta.attendanceStatus.forEach((sa) => {
        attendanceMap.set(`${ta.classNum}-${sa.userId}`, sa.isPresent);
      });
    });

    const sortedStudents = [...teamStudents].sort((a, b) =>
      (a.displayName ?? '').localeCompare(b.displayName ?? ''),
    );

    const dataRows = sortedStudents.map((student) => {
      const fallCells = Array.from({ length: FALL_CLASSES }, (_, i) => {
        const classNumber = i + 1;
        const status = attendanceMap.get(
          `${classNumber}-${student.userId}`,
        );
        if (status === 1) return 'P';
        if (status === 2) return 'A';
        return '';
      });

      const springCells = Array.from({ length: SPRING_CLASSES }, (_, i) => {
        const classNumber = FALL_CLASSES + i + 1;
        const status = attendanceMap.get(
          `${classNumber}-${student.userId}`,
        );
        if (status === 1) return 'P';
        if (status === 2) return 'A';
        return '';
      });

      // Escape display name in case it contains commas
      const safeName = (student.displayName ?? '').includes(',')
        ? `"${student.displayName}"`
        : (student.displayName ?? '');

      return [
        student.bkId ?? '',
        safeName,
        student.jobTitle ?? '',
        ...fallCells,
        ...springCells,
      ].join(',');
    });

    const csvContent = [headers.join(','), ...dataRows].join('\n');
    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const now = new Date();
    const timestamp = now
      .toISOString()
      .slice(0, 16)
      .replace('T', ' ')
      .replace(':', '-');
    const safeClassName = className.replace(/[^a-z0-9]/gi, '_');
    const filename = `${safeClassName}_attendance_${timestamp}.csv`;
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleChangeClassNum = async (event: SelectChangeEvent) => {
    setClassNum(Number(event.target.value));
    setDisableClassDate(false);
    setAttendanceStatusText('');
    const selectedTeamAttendance: TeamAttendance | undefined =
      getTeamAttendanceByClassNum(teamAttendance, Number(event.target.value));
    if (selectedTeamAttendance) {
      setClassDate(selectedTeamAttendance.classDate.toString());
      setDisableClassDate(true);
      if (
        selectedTeamAttendance.attendanceStatus.length < teamStudents.length
      ) {
        setAttendanceStatusText(
          'Please complete the pending attendance for ' +
            getTermClassLabel(selectedTeamAttendance.classNum),
        );
      }
      setCompletedTeamAttendances(
        selectedTeamAttendance.attendanceStatus.length,
      );
    } else {
      setClassDate('');
      setCompletedTeamAttendances(0);
    }
  };

  const handleClassDateChange = (date) => {
    if (!dayjs(date).isValid() || date === null) {
      setClassDateErrorText('Enter valid date');
      setClassDateError(true);
    } else {
      setClassDateErrorText('');
      setClassDateError(false);
      setClassDate(date);
    }
  };

  const shouldDisableDate = useCallback(
    (date) => {
      const isWeekday = date.day() >= 1 && date.day() <= 5;
      const isUsedDate = usedDates.some((d) => d.isSame(date, 'day'));
      return isWeekday || isUsedDate;
    },
    [usedDates],
  );

  const handleOpenModal = () => {
    setModalDate(classDate);
    setOpenModal(true);
  };

  const handleCloseModal = () => setOpenModal(false);

  const handleDateChange = (newValue) => {
    if (!dayjs(newValue).isValid() || newValue === null) {
      setClassDateErrorText('Enter valid date');
      setClassDateError(true);
    } else {
      setClassDateErrorText('');
      setClassDateError(false);
      setModalDate(newValue);
    }
  };

  const handleUpdateDate = async () => {
    await updateAttendanceDate(
      Number(selectedTeam),
      classNum,
      new Date(modalDate).toISOString(),
    );
    setClassDate(modalDate);
    const updated = teamAttendance.map((a) =>
      a.teamId === Number(selectedTeam) && a.classNum === classNum
        ? { ...a, classDate: new Date(modalDate) }
        : a,
    );
    setTeamAttendance(updated);
    const dates = updated.map((a) => dayjs(a.classDate).startOf('day'));
    setUsedDates(dates);
    handleCloseModal();
  };

  // Function to update or add attendance for a student
  const updateAttendance = (userId: number, newStatus: number) => {
    const studentDetails = teamStudents.find(
      (student) => student.userId === userId,
    );
    const newTeamAttendance: TeamAttendance[] = [
      {
        teamId: Number(selectedTeam),
        classNum: classNum,
        classDate: new Date(classDate),
        attendanceStatus: studentDetails
          ? [
              {
                bkId: studentDetails.bkId,
                userId: studentDetails.userId,
                displayName: studentDetails.displayName,
                isPresent: newStatus,
              },
            ]
          : [],
      },
    ];

    // Save attendance when no attendance data exists for the team
    if (teamAttendance.length === 0) {
      setTeamAttendance(newTeamAttendance);
      setDisableClassDate(true);
      setCompletedTeamAttendances(newTeamAttendance[0].attendanceStatus.length);
      return;
    }

    // Save attendance when attendance data exists, but is empty for the selected class
    const teamAttendanceByClassNum = getTeamAttendanceByClassNum(
      teamAttendance,
      classNum,
    );
    if (!teamAttendanceByClassNum) {
      teamAttendance.push(newTeamAttendance[0]);
      setTeamAttendance(teamAttendance);
      setCompletedTeamAttendances(newTeamAttendance[0].attendanceStatus.length);
    }

    // Find the correct team and class
    setTeamAttendance((prevAttendance) =>
      prevAttendance.map((teamAttendance) => {
        if (teamAttendance.classNum === classNum) {
          const existingStudent = teamAttendance.attendanceStatus.find(
            (student) => student.userId === userId,
          );

          if (existingStudent) {
            // Scenario 2: Update existing student's attendance
            return {
              ...teamAttendance,
              attendanceStatus: teamAttendance.attendanceStatus.map(
                (student) =>
                  student.userId === userId
                    ? { ...student, isPresent: newStatus } // Update status
                    : student,
              ),
            };
          } else {
            setCompletedTeamAttendances(
              teamAttendance.attendanceStatus.length + 1,
            );
            if (
              teamAttendance.attendanceStatus.length + 1 ===
              teamStudents.length
            ) {
              setNextClassNum(teamAttendance.classNum + 1);
              setUsedDates((prevDates) => [
                ...prevDates,
                dayjs(classDate).startOf('day'),
              ]);
            }
            // Scenario 1: Add new student's attendance
            if (studentDetails) {
              return {
                ...teamAttendance,
                attendanceStatus: [
                  ...teamAttendance.attendanceStatus,
                  {
                    bkId: studentDetails.bkId,
                    userId: studentDetails.userId,
                    displayName: studentDetails.displayName,
                    isPresent: newStatus,
                  },
                ],
              };
            }
          }
        }
        return teamAttendance;
      }),
    );
  };

  const handleRadioChange = async (
    _event: React.MouseEvent<HTMLElement>,
    newValue: string | null,
    student: TeamStudent,
  ) => {
    // ToggleButtonGroup passes null when the user clicks the already-selected
    // button (deselection).  Ignore that — attendance must be P or A.
    if (newValue === null) return;

    const newAttendanceStatus = Number(newValue);
    updateAttendance(student.userId, newAttendanceStatus);
    try {
      await saveAttendance(
        student.userId,
        selectedTeam,
        classNum.toString(),
        newAttendanceStatus,
        new Date(classDate).toISOString(),
      );
      showSnackbar('Attendance saved', 'success');
    } catch {
      showSnackbar('Failed to save attendance', 'error');
    }
  };

  const filteredStudents = useMemo(() => {
    if (!searchText) return teamStudents;
    const q = searchText.toLowerCase();
    return teamStudents.filter(
      (s) =>
        s.displayName?.toLowerCase().includes(q) ||
        s.bkId?.toLowerCase().includes(q),
    );
  }, [teamStudents, searchText]);

  const attendanceStats = useMemo(() => {
    if (!showCalendar || !classNum) return null;
    const currentAttendance = getTeamAttendanceByClassNum(teamAttendance, classNum);
    let presentCount = 0;
    let absentCount = 0;
    if (currentAttendance?.attendanceStatus.length) {
      presentCount = currentAttendance.attendanceStatus.filter(
        (s) => String(s.isPresent) === '1',
      ).length;
      absentCount = currentAttendance.attendanceStatus.filter(
        (s) => String(s.isPresent) === '2',
      ).length;
    }
    const totalPlotted = presentCount + absentCount;
    const hasData = totalPlotted > 0;
    const presentPct = hasData ? (presentCount / totalPlotted) * 100 : 0;
    const absentPct = hasData ? 100 - presentPct : 0;
    const totalStudents = teamStudents.length;
    const filledPct = totalStudents ? (totalPlotted / totalStudents) * 100 : 0;
    return { presentCount, absentCount, totalPlotted, hasData, presentPct, absentPct, totalStudents, filledPct };
  }, [teamAttendance, classNum, showCalendar, teamStudents]);

  return (
    <>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Title titleHeader="Attendance" />
        <Link
          href={SCHEDULE_LINK}
          target="_blank"
          rel="noopener"
          sx={{
            display: 'inline-block',
            pr: '1rem',
            fontSize: '1rem',
            position: 'relative',
            top: '-.2rem',
          }}
        >
          Yearly calendar
        </Link>
      </Box>
      <GcPageContainer>
        <Grid2
          sx={{ textAlign: 'left', alignItems: 'flex-start', pt: 0.5 }}
          container
          spacing={{ xs: 2 }}
        >
          <Grid2 size={{ xs: 6, md: 4, lg: 2.5 }}>
            <Grid2 sx={{ maxWidth: 225 }}>
              <ClassSelector onClassChange={setUserTeamOption} initialClassId={initialClassId} />
            </Grid2>
          </Grid2>
          {showCalendar && (
            <Grid2 size={{ xs: 6, md: 4, lg: 1.5 }}>
              <FormControl
                variant="outlined"
                size="small"
                fullWidth
                sx={{ maxWidth: 225 }}
              >
                <InputLabel id="term-select-label">Term</InputLabel>
                <Select
                  labelId="term-select-label"
                  label="Term"
                  id="term-select"
                  value={term}
                  onChange={(e) => setTerm(e.target.value as 'Fall' | 'Spring')}
                >
                  <MenuItem value="Fall">Sem 1 (Fall)</MenuItem>
                  <MenuItem value="Spring">Sem 2 (Spring)</MenuItem>
                </Select>
              </FormControl>
            </Grid2>
          )}
          {term && showCalendar && (
            <Grid2 size={{ xs: 12, lg: 6 }}>
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 1,
                }}
              >
                {[...Array(15)].map((_, index) => {
                  const displayNum = index + 1;
                  const actualClassNum =
                    term === 'Fall' ? displayNum : displayNum + 15;
                  const isDisabled = nextClassNum < actualClassNum;
                  const attendance = getTeamAttendanceByClassNum(teamAttendance, actualClassNum);
                  const isComplete = attendance?.attendanceStatus.length === teamStudents.length && teamStudents.length > 0;
                  const isPending = !isComplete && attendance !== undefined;
                  const isPlain = !isComplete && !isPending;

                  return (
                    <Button
                      key={actualClassNum}
                      variant={
                        classNum === actualClassNum ? 'contained' : 'outlined'
                      }
                      color={isComplete ? 'success' : isPending ? 'warning' : 'primary'}
                      disabled={isDisabled}
                      onClick={() =>
                        handleChangeClassNum({
                          target: { value: actualClassNum.toString() },
                        } as SelectChangeEvent)
                      }
                      sx={{
                        width: { xs: 36, sm: 30 },
                        height: { xs: 36, sm: 30 },
                        borderRadius: '50%',
                        minWidth: 0,
                        mt: 0.5,
                        mb: 2,
                        padding: 0,
                        fontSize: { xs: '0.75rem', sm: '0.7rem' },
                        // Make plain (neither pending nor complete) outlined circles use tertiary accent for visibility
                        ...(isPlain ? {
                          '&.MuiButton-outlined': {
                            color: (theme) => theme.palette.tertiary?.main,
                            borderColor: (theme) => theme.palette.tertiary?.main,
                            '&:hover': { borderColor: (theme) => theme.palette.tertiary?.dark },
                          },
                        } : {}),
                       }}
                     >
                       {displayNum}
                     </Button>
                   );
                 })}
               </Box>
             </Grid2>
           )}
          {loading && (
            <Grid2 size={{ xs: 12 }}>
              <LinearProgress />
            </Grid2>
          )}
          {attendanceStatusText && (
            <Grid2 size={{ xs: 12 }}>
              <Alert severity="warning" sx={{ py: 0 }}>{attendanceStatusText}</Alert>
            </Grid2>
          )}
          {isFallLocked && (
            <Grid2 size={{ xs: 12 }}>
              <Alert severity="info" sx={{ py: 0 }}>
                Fall attendance updates are currently disabled.
              </Alert>
            </Grid2>
          )}
          {term && showCalendar && !isFallLocked && (
            <Grid2 size={{ xs: 12, lg: 2 }}>
              <Box display="flex" alignItems="center" flexWrap="wrap" gap={1}>
                {disableClassDate && classDate ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 160 }}>
                    <Typography variant="body2">
                      {dayjs(classDate).format('MMM D, YYYY')}
                    </Typography>
                    <GcTooltip title="Update date">
                      <IconButton size="small" color="primary" onClick={handleOpenModal}>
                        <UpdateIcon fontSize="small" />
                      </IconButton>
                    </GcTooltip>
                  </Box>
                ) : (
                  <FormControl
                    fullWidth
                    sx={{ maxWidth: { xs: '100%', sm: 200 } }}
                    error={classDateError}
                  >
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        disableFuture
                        label="Class Date"
                        views={['day']}
                        format="MM/DD/YYYY"
                        value={dayjs(classDate)}
                        minDate={dayjs('2022-08-27')}
                        maxDate={dayjs(new Date())}
                        shouldDisableDate={shouldDisableDate}
                        onChange={(newValue) =>
                          handleClassDateChange(newValue?.hour(14))
                        }
                        slots={{
                          textField: (params) => (
                            <TextField
                              variant="outlined"
                              {...params}
                              size="small"
                            />
                          ),
                        }}
                      />
                    </LocalizationProvider>
                    <FormHelperText>{classDateErrorText}</FormHelperText>
                  </FormControl>
                )}
              </Box>
            </Grid2>
          )}

          <Dialog open={openModal} onClose={handleCloseModal}>
            <DialogTitle>Update Class Date</DialogTitle>
            <DialogContent>
              <FormControl sx={{ width: '100%' }} error={classDateError}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    disableFuture
                    label="Select New Class Date"
                    views={['day']}
                    format="MM/DD/YYYY"
                    value={dayjs(modalDate)}
                    minDate={dayjs('2022-08-27')}
                    maxDate={dayjs(new Date())}
                    shouldDisableDate={shouldDisableDate}
                    onChange={(newValue) =>
                      handleDateChange(newValue?.hour(14))
                    }
                    slots={{
                      textField: (params) => (
                        <TextField variant="filled" {...params} size="small" />
                      ),
                    }}
                  />
                </LocalizationProvider>
                <FormHelperText>{classDateErrorText}</FormHelperText>
              </FormControl>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseModal} variant="text">
                Cancel
              </Button>
              {classDate !== modalDate && (
                <Button onClick={handleUpdateDate} variant="contained">
                  Update
                </Button>
              )}
            </DialogActions>
          </Dialog>
          <Grid2 size={{ xs: 12 }}>
            <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
              {/* Header: search + stats */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 1,
                  px: 1,
                  py: 0.75,
                  bgcolor: 'surface.muted',
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Box sx={{ flex: 1, minWidth: 180, maxWidth: 320 }}>
                  <TextField
                    size="small"
                    fullWidth
                    placeholder="Search by name or BKID…"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                </Box>
                {attendanceStats && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ fontSize: '0.8rem', color: 'text.secondary', minWidth: 70 }}>
                      Class {classNum}
                    </Box>
                    <Box sx={{ minWidth: 140 }}>
                      <Tooltip
                        title={
                          attendanceStats.hasData
                            ? `Present: ${attendanceStats.presentCount} (${attendanceStats.presentPct.toFixed(0)}%) | Absent: ${attendanceStats.absentCount} (${(100 - attendanceStats.presentPct).toFixed(0)}%) | Filled: ${attendanceStats.totalPlotted}/${attendanceStats.totalStudents} (${attendanceStats.filledPct.toFixed(0)}%)`
                            : 'No attendance recorded yet'
                        }
                        arrow
                      >
                        <Box
                          sx={{
                            height: 10,
                            borderRadius: 5,
                            overflow: 'hidden',
                            bgcolor: attendanceStats.hasData ? 'grey.300' : 'grey.400',
                            display: 'flex',
                            cursor: attendanceStats.hasData ? 'pointer' : 'default',
                          }}
                        >
                          {attendanceStats.hasData ? (
                            <>
                              <Box sx={{ width: `${attendanceStats.presentPct}%`, bgcolor: 'success.main' }} />
                              <Box sx={{ width: `${attendanceStats.absentPct}%`, bgcolor: 'error.main' }} />
                            </>
                          ) : (
                            <Box sx={{ flex: 1, bgcolor: 'grey.400' }} />
                          )}
                        </Box>
                      </Tooltip>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.25, fontSize: '0.75rem', color: 'text.secondary' }}>
                        <span>P: {attendanceStats.presentCount}</span>
                        <span>A: {attendanceStats.absentCount}</span>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.25, fontSize: '0.7rem', color: 'text.secondary' }}>
                        <span>Total: {attendanceStats.totalStudents}</span>
                        <span>Filled: {attendanceStats.filledPct.toFixed(0)}%</span>
                      </Box>
                    </Box>
                    <GcTooltip title="Export">
                      <IconButton onClick={exportAttendanceCSV} sx={{ color: (theme) => theme.palette.tertiary?.main }}>
                        <FileDownloadIcon />
                      </IconButton>
                    </GcTooltip>
                  </Box>
                )}
              </Box>

              {/* Column header row */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 2,
                  py: 0.75,
                  bgcolor: 'surface.muted',
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography variant="caption" fontWeight="bold" color="text.secondary">NAME</Typography>
                <Typography variant="caption" fontWeight="bold" color="text.secondary">ATTENDANCE</Typography>
              </Box>

              {/* Student list */}
              <Box
                sx={{ overflowY: 'auto' }}
              >
                {!showCalendar ? (
                  <Box sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
                    <Typography variant="body1">Select a class above to view and record attendance.</Typography>
                  </Box>
                ) : filteredStudents.length === 0 ? (
                  <Box sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
                    <Typography variant="body2">No students found.</Typography>
                  </Box>
                ) : (
                  filteredStudents.map((student, index) => (
                    <Box key={student.userId}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          py: 1.5,
                          px: 2,
                        }}
                      >
                        <Box>
                          <Typography variant="body2" fontWeight="bold">{student.displayName}</Typography>
                          <Typography variant="caption" color="text.secondary">{student.bkId}</Typography>
                        </Box>
                        {(() => {
                          const status = String(getAttendanceStatusByUserIdAndClassNum(teamAttendance, student.userId, classNum));
                          const isPresent = status === '1';
                          const isAbsent = status === '2';
                          return (
                            <FormControl>
                              <ToggleButtonGroup
                                size="small"
                                value={status}
                                sx={{ boxShadow: 'rgb(0 0 0 / 10%) 0.2em 0.2em 1em' }}
                                exclusive
                                onChange={(e, val) => handleRadioChange(e, val, student)}
                                aria-label="Attendance"
                                disabled={!(classDate && classNum) || isFallLocked}
                              >
                                <ToggleButton
                                  value="1"
                                  aria-label="Present"
                                  sx={{
                                    '&.Mui-selected, &.Mui-selected:hover': {
                                      backgroundColor: 'rgba(76, 175, 80, 0.18)',
                                      color: '#2e7d32',
                                    },
                                  }}
                                >
                                  {isPresent ? <CheckCircleIcon fontSize="small" /> : <CheckCircleOutlineIcon fontSize="small" />}
                                </ToggleButton>
                                <ToggleButton
                                  value="2"
                                  aria-label="Absent"
                                  sx={{
                                    '&.Mui-selected, &.Mui-selected:hover': {
                                      backgroundColor: 'rgba(244, 67, 54, 0.15)',
                                      color: '#c62828',
                                    },
                                  }}
                                >
                                  {isAbsent ? <CancelIcon fontSize="small" /> : <HighlightOffIcon fontSize="small" />}
                                </ToggleButton>
                              </ToggleButtonGroup>
                            </FormControl>
                          );
                        })()}
                      </Box>
                      {index < filteredStudents.length - 1 && <Divider />}
                    </Box>
                  ))
                )}
              </Box>

              {/* Footer: completion progress */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  px: 2,
                  py: 1,
                  borderTop: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'grey.50',
                }}
              >
                <LinearProgress
                  variant="determinate"
                  value={teamStudents.length ? (completedTeamAttendances / teamStudents.length) * 100 : 0}
                  sx={{ width: 100, borderRadius: 2, height: 6 }}
                />
                <Typography variant="caption" color="text.secondary">
                  {completedTeamAttendances}/{teamStudents.length} completed
                </Typography>
              </Box>
            </Box>
          </Grid2>
        </Grid2>
      </GcPageContainer>
    </>
  );
};

export default Attendance;
