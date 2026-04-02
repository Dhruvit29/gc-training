import { useState, useMemo, useEffect } from 'react';
import {
  Alert,
  Box,
  Button,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
  Snackbar,
  Typography,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import Title from '../../../common/components/Title';
import { getUserProfile, setUserProfile } from '../../../redux/userSlice';
import { fetchStudentsByTeams } from '../../../api/attendance/attendanceApi';
import { ClassEffectiveSchedule, Region, Team, TeamStudent } from '../../../common/types/types';
import { parseClassName, categorizeStudents } from './util/classUtil';
import StudentTransferModal from './TransferModal';
import AddUserModal from './AddUserModal';
import CreateClassModal from './CreateClassModal';
import { GcDialog } from '../../../common/util/dialogUtil';
import {
  removeClassMember,
  addClassMember,
  transferClassMember,
} from '../../../api/classManagement/classManagementApi';
import {
  getClassSchedule,
  getCenterSchedule,
  getClassesWithEffectiveSchedule,
} from '../../../api/schedules/schedulesApi';
import { hasResourceAccess } from '../../../common/util/featureAccessUtil';
import { exportClassesToCSV } from '../../../common/util/exportUtils';
import { PRIVILEDGE_TYPE, RESOURCE_NAME } from '../../../common/constants';
import ClassSidebar from './ClassSidebar';
import ClassDetailsPanel from './ClassDetailsPanel';
import useClassSearch from './useClassSearch';
import { useTheme } from '@mui/material/styles';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SnackbarState {
  open: boolean;
  message: string;
  severity: 'success' | 'error' | 'info';
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const ClassManagement = () => {
  const dispatch = useDispatch();
  const userProfile = useSelector(getUserProfile) || {};
  const theme = useTheme();

  // ── Class list & selection ─────────────────────────────────────────────
  const [classSearchValue, setClassSearchValue] = useState<Team | null>(null);
  const [classInputValue, setClassInputValue] = useState<string>('');
  const [selectedClass, setSelectedClass] = useState<Team>();
  const [classDetails, setClassDetails] = useState<TeamStudent[] | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [effectiveSchedule, setEffectiveSchedule] = useState<ClassEffectiveSchedule | null>(null);

  // ── Panel state ────────────────────────────────────────────────────────
  const [openPanel, setOpenPanel] = useState<string | null>('students');

  // ── Modals ─────────────────────────────────────────────────────────────
  const [transferModalOpen, setTransferModalOpen] = useState<boolean>(false);
  const [addModalOpen, setAddModalOpen] = useState<boolean>(false);
  const [createModalOpen, setCreateModalOpen] = useState<boolean>(false);
  const [selectedStudentForTransfer, setSelectedStudentForTransfer] =
    useState<TeamStudent | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedStudentForDelete, setSelectedStudentForDelete] =
    useState<TeamStudent | null>(null);
  const [selectedStudentForDeleteRole, setSelectedStudentForDeleteRole] =
    useState('');

  // ── Export ─────────────────────────────────────────────────────────────
  const [exporting, setExporting] = useState(false);

  // ── Snackbar ───────────────────────────────────────────────────────────
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: '',
    severity: 'success',
  });

  const showSnackbar = (message: string, severity: SnackbarState['severity'] = 'success') =>
    setSnackbar({ open: true, message, severity });

  // ── Derived values ─────────────────────────────────────────────────────

  const handleToggle = (panel: string) => {
    setOpenPanel((prev) => (prev === panel ? prev : panel));
  };

  const canAddMember = hasResourceAccess(
    userProfile.featureAccess,
    RESOURCE_NAME.CLASSES,
    PRIVILEDGE_TYPE.CREATE
  );

  const canCreateClass = (userProfile.roles || []).includes('it-admin');

  const regions: Region[] = userProfile?.userRegions || [];

  const allClasses = useMemo(() => {
    const baseTeams: Team[] = userProfile?.userTeams || [];
    const seenTeamIds = new Set<number>();
    return baseTeams.filter((team) => {
      if (seenTeamIds.has(team.id)) return false;
      seenTeamIds.add(team.id);
      return true;
    });
  }, [userProfile?.userTeams]);

  const regionColorMap: Record<string, string> = {
    NE: theme.palette.tertiary?.main || '#1976d2',
    SE: '#d32f2f',
    MW: '#388e3c',
    W: '#f57c00',
  };

  const availableTeamsForTransfer = useMemo(() => {
    if (!selectedClass) return [];
    return allClasses.filter((team) => team.id !== selectedClass.id);
  }, [allClasses, selectedClass]);

  const classInfo = selectedClass
    ? parseClassName(
        selectedClass.displayName,
        userProfile?.userRegions || [],
        userProfile?.userCenters || []
      )
    : null;

  const categorizedData = categorizeStudents(classDetails);

  // ── Class selection ────────────────────────────────────────────────────

  const handleClassClick = async (classItem: Team) => {
    setSelectedClass(classItem);
    setLoading(true);
    setEffectiveSchedule(null);
    try {
      const [students, classSchedule] = await Promise.all([
        fetchStudentsByTeams(classItem.id),
        getClassSchedule(classItem.id),
      ]);
      const uniqueStudents = Array.from(
        new Map(students.map((student) => [student.bkId, student])).values()
      );
      setClassDetails(uniqueStudents);

      if (classSchedule) {
        setEffectiveSchedule({
          teamId: classItem.id,
          displayName: classItem.displayName,
          dayOfWeek: classSchedule.dayOfWeek,
          startTime: classSchedule.startTime,
          endTime: classSchedule.endTime,
          hasOverride: true,
          notes: classSchedule.notes,
        });
      } else {
        const info = parseClassName(
          classItem.displayName,
          userProfile?.userRegions || [],
          userProfile?.userCenters || []
        );
        const center = (userProfile?.userCenters || []).find(
          (c) => c.centerName === info?.center
        );
        if (center?.centerId) {
          const centerSchedule = await getCenterSchedule(center.centerId);
          if (centerSchedule) {
            setEffectiveSchedule({
              teamId: classItem.id,
              displayName: classItem.displayName,
              dayOfWeek: centerSchedule.dayOfWeek,
              startTime: centerSchedule.startTime,
              endTime: centerSchedule.endTime,
              hasOverride: false,
            });
          }
        }
      }
    } catch (err) {
      console.error('Error fetching class details:', err);
    } finally {
      setLoading(false);
    }
  };

  // ── Search hook ────────────────────────────────────────────────────────

  const {
    selected: searchSelected,
    input: searchInput,
    handleChange: handleSearchChange,
    handleInputChange: handleSearchInputChange,
  } = useClassSearch(
    (team) => {
      if (team) {
        setClassSearchValue(team);
        setSelectedClass(team);
        handleClassClick(team);
      } else {
        setClassSearchValue(null);
        setSelectedClass(undefined);
        setClassDetails(null);
        setEffectiveSchedule(null);
      }
    },
    () => {
      setClassSearchValue(null);
      setClassInputValue('');
      setSelectedClass(undefined);
      setClassDetails(null);
      setEffectiveSchedule(null);
    }
  );

  useEffect(() => {
    setClassSearchValue(searchSelected);
    setClassInputValue(searchInput);
  }, [searchSelected, searchInput]);

  // ── Member handlers ────────────────────────────────────────────────────

  const handleTransferStudent = (student: TeamStudent) => {
    setSelectedStudentForTransfer(student);
    setTransferModalOpen(true);
  };

  const handleDeleteStudent = (student: TeamStudent, role: string) => {
    setSelectedStudentForDelete(student);
    setSelectedStudentForDeleteRole(role);
    setDeleteModalOpen(true);
  };

  const handleTransferConfirm = async (studentId: number, targetTeamId: number) => {
    if (!selectedClass) return;
    try {
      await transferClassMember(studentId, selectedClass.id, targetTeamId);
      if (classDetails) {
        setClassDetails(classDetails.filter((s) => s.userId !== studentId));
      }
      setTransferModalOpen(false);
      setSelectedStudentForTransfer(null);
    } catch (err) {
      console.error('Error transferring student:', err);
    }
  };

  const handleDeleteConfirm = async (student: TeamStudent) => {
    if (!selectedClass) return;
    await removeClassMember(
      selectedClass.id,
      student.userId,
      '',
      selectedStudentForDeleteRole
    ).then(() => {
      if (classDetails) {
        setClassDetails(classDetails.filter((s) => s.bkId !== student.bkId));
      }
      setDeleteModalOpen(false);
      setSelectedStudentForDelete(null);
      setSelectedStudentForDeleteRole('');
    });
  };

  const handleTransferModalClose = () => {
    setTransferModalOpen(false);
    setSelectedStudentForTransfer(null);
  };

  const handleAddUser = async (user: any, memberRole: string) => {
    let roleNames: string[] = [];
    if (memberRole === 'teacher') roleNames = ['gk'];
    else if (memberRole === 'gc') roleNames = ['gc'];
    else if (memberRole === 'rgc') roleNames = ['rgc'];
    await addClassMember(user.teamId, user.userId, user.role, memberRole);
    setClassDetails((prev) => [...(prev || []), { ...user, roleNames }]);
  };

  // ── Export handler ─────────────────────────────────────────────────────

  const handleExport = async () => {
    setExporting(true);
    try {
      const userCenters = userProfile?.userCenters || [];
      const userRegions = userProfile?.userRegions || [];
      const uniqueCenterIds = [
        ...new Set(userCenters.map((c: any) => c.centerId).filter(Boolean) as number[]),
      ];

      const results = await Promise.all(
        uniqueCenterIds.map((centerId) => getClassesWithEffectiveSchedule(centerId))
      );
      const scheduleMap = new Map(results.flat().map((s) => [s.teamId, s]));

      const rows = allClasses.map((team) => {
        const info = parseClassName(team.displayName, userRegions, userCenters);
        const schedule = scheduleMap.get(team.id);
        return {
          className: team.displayName,
          department: info?.department || '',
          region: info?.region || '',
          center: info?.center || '',
          level: info?.level || '',
          scheduleDay: schedule?.dayOfWeek || '',
          startTime: schedule?.startTime || '',
          endTime: schedule?.endTime || '',
          scheduleType: schedule
            ? schedule.hasOverride
              ? 'Override'
              : 'Center Default'
            : '',
          notes: schedule?.notes || '',
        };
      });

      const today = new Date().toISOString().slice(0, 10);
      exportClassesToCSV(rows, `classes_${today}.csv`);
      showSnackbar(`Exported ${rows.length} class${rows.length !== 1 ? 'es' : ''}.`);
    } catch (err) {
      showSnackbar('Failed to export classes. Please try again.', 'error');
    } finally {
      setExporting(false);
    }
  };

  // ── Create class handler ───────────────────────────────────────────────

  const handleClassCreated = (newTeam: Team) => {
    // Optimistically add to Redux so the sidebar updates without a reload
    const updatedTeams = [...(userProfile?.userTeams || []), newTeam];
    dispatch(setUserProfile({ ...userProfile, userTeams: updatedTeams }));
    setCreateModalOpen(false);
    showSnackbar(`Class "${newTeam.displayName}" created successfully.`);
    // Auto-select and load the new class
    handleClassClick(newTeam);
  };

  // ── Render ─────────────────────────────────────────────────────────────

  return (
    <>
      <Title titleHeader="Class Management" />

      <Paper
        elevation={6}
        sx={{
          width: '100%',
          p: 1,
          overflow: { xs: 'visible', md: 'hidden' },
        }}
      >
        <Box
          display="flex"
          gap={{ xs: 2, md: 3 }}
          p={1}
          flexDirection={{ xs: 'column', md: 'row' }}
        >
          {/* Sidebar — class list + search */}
          <ClassSidebar
            classes={allClasses}
            regions={regions}
            selectedValue={classSearchValue}
            searchValue={classInputValue}
            regionColorMap={regionColorMap}
            onSelectClassChange={handleSearchChange}
            onSearchInputChange={handleSearchInputChange}
            onOpenCreateClass={() => setCreateModalOpen(true)}
            canCreateClass={canCreateClass}
            onExport={handleExport}
            exporting={exporting}
          />

          {/* Detail panel */}
          <Paper
            elevation={3}
            sx={{
              width: { xs: '100%', md: '70%' },
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              height: { xs: 'auto', md: '69vh' },
              minHeight: { xs: 280, md: 'unset' },
              overflow: { xs: 'auto', md: 'hidden' },
            }}
          >
            <ClassDetailsPanel
              selectedClass={selectedClass}
              classInfo={classInfo}
              categorizedData={categorizedData}
              loading={loading}
              canAddMember={canAddMember}
              openPanel={openPanel}
              onToggle={handleToggle}
              onAddClick={() => setAddModalOpen(true)}
              onTransferStudent={handleTransferStudent}
              onDeleteStudent={handleDeleteStudent}
              effectiveSchedule={effectiveSchedule}
            />
          </Paper>
        </Box>
      </Paper>

      {/* Create Class Modal (it-admin only) */}
      {canCreateClass && (
        <CreateClassModal
          open={createModalOpen}
          onClose={() => setCreateModalOpen(false)}
          regions={regions}
          centers={userProfile?.userCenters || []}
          onCreated={handleClassCreated}
        />
      )}

      {/* Student Transfer Modal */}
      {selectedClass && (
        <StudentTransferModal
          open={transferModalOpen}
          onClose={handleTransferModalClose}
          student={selectedStudentForTransfer}
          currentTeam={selectedClass}
          availableTeams={availableTeamsForTransfer}
          onTransfer={handleTransferConfirm}
          userRegions={userProfile?.userRegions || []}
        />
      )}

      {selectedClass && (
        <AddUserModal
          open={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          currentTeam={selectedClass}
          onAddUser={handleAddUser}
        />
      )}

      {/* Delete confirmation */}
      {selectedStudentForDelete && (
        <GcDialog
          open={deleteModalOpen}
          onClose={() => {
            setDeleteModalOpen(false);
            setSelectedStudentForDelete(null);
          }}
        >
          <DialogTitle>Confirm Removal</DialogTitle>
          <DialogContent dividers>
            <Typography>
              Are you sure you want to remove{' '}
              <strong>{selectedStudentForDelete.displayName}</strong> from this class?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => {
                setDeleteModalOpen(false);
                setSelectedStudentForDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleDeleteConfirm(selectedStudentForDelete)}
              variant="contained"
              color="error"
            >
              Remove
            </Button>
          </DialogActions>
        </GcDialog>
      )}

      {/* Success / error snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default ClassManagement;
