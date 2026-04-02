import { Box, Button, Chip, Divider, List, Stack, Tooltip, Typography } from '@mui/material';
import React from 'react';
import {
  CategorizedStudents,
  ClassEffectiveSchedule,
  ClassInfo,
  Team,
  TeamStudent,
} from '../../../common/types/types';
import {
  Groups as StudentsIcon,
  ManageAccounts as GCIcon,
  CoPresent as TeacherIcon,
  Add as AddIcon,
  CalendarToday as CalendarIcon,
  LocationOn as LocationIcon,
  School as DepartmentIcon,
  Public as RegionIcon,
  Layers as LevelIcon,
} from '@mui/icons-material';
import ExpandableSection from './ClassAccordian';
import { formatScheduleTime } from '../../../common/util/daysUtils';

const DAY_LABELS: Record<string, string> = {
  MONDAY: 'Mon', TUESDAY: 'Tue', WEDNESDAY: 'Wed',
  THURSDAY: 'Thu', FRIDAY: 'Fri', SATURDAY: 'Sat', SUNDAY: 'Sun',
};

export interface ClassDetailsPanelProps {
  selectedClass?: Team;
  classInfo: ClassInfo | null;
  categorizedData: CategorizedStudents;
  loading: boolean;
  canAddMember: boolean;
  openPanel: string | null;
  onToggle: (panel: string) => void;
  onAddClick: () => void;
  onTransferStudent: (student: TeamStudent) => void;
  onDeleteStudent: (student: TeamStudent, role: string) => void;
  effectiveSchedule?: ClassEffectiveSchedule | null;
}

const ClassDetailsPanel: React.FC<ClassDetailsPanelProps> = ({
  selectedClass,
  classInfo,
  categorizedData,
  loading,
  canAddMember,
  openPanel,
  onToggle,
  onAddClick,
  onTransferStudent,
  onDeleteStudent,
  effectiveSchedule,
}) => {
  if (!selectedClass) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
        }}
      >
        <Typography variant="h6" color="text.secondary">
          Select a class to view details
        </Typography>
      </Box>
    );
  }

  const chipData = [
    { label: `Department: ${classInfo?.department}` },
    { label: `Region: ${classInfo?.region}` },
    { label: `Center: ${classInfo?.center}` },
    { label: classInfo?.level },
  ];

  const scheduleText = effectiveSchedule?.dayOfWeek
    ? `${DAY_LABELS[effectiveSchedule.dayOfWeek] ?? effectiveSchedule.dayOfWeek} · ${formatScheduleTime(effectiveSchedule.startTime)} – ${formatScheduleTime(effectiveSchedule.endTime)}`
    : null;

  return (
    <>
      <Box
        sx={{
          mb: 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Typography variant="h5" gutterBottom>
          {selectedClass.displayName}
        </Typography>

        {canAddMember && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            size="small"
            onClick={onAddClick}
          >
            Add
          </Button>
        )}
      </Box>

      {(classInfo || effectiveSchedule) && (
        <Box
          sx={{
            mb: 1.5,
            px: 2,
            py: 1.5,
            borderRadius: 2,
            bgcolor: 'grey.50',
            border: '1px solid',
            borderColor: 'grey.200',
          }}
        >
          <Stack
            direction="row"
            flexWrap="wrap"
            divider={<Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />}
            spacing={1.5}
            alignItems="center"
          >
            {classInfo?.department && (
              <InfoItem icon={<DepartmentIcon />} label={classInfo.department} />
            )}
            {classInfo?.region && (
              <InfoItem icon={<RegionIcon />} label={classInfo.region} />
            )}
            {classInfo?.center && (
              <InfoItem icon={<LocationIcon />} label={classInfo.center} />
            )}
            {classInfo?.level && (
              <InfoItem icon={<LevelIcon />} label={classInfo.level} />
            )}
            {scheduleText && (
              <Tooltip
                title={
                  effectiveSchedule?.hasOverride
                    ? 'Class-specific schedule'
                    : 'Inherited from center default'
                }
                arrow
              >
                <Stack direction="row" alignItems="center" spacing={0.5} sx={{ cursor: 'default' }}>
                  <CalendarIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {scheduleText}
                  </Typography>
                  <Chip
                    label={effectiveSchedule?.hasOverride ? 'Override' : 'Default'}
                    size="small"
                    color={effectiveSchedule?.hasOverride ? 'primary' : 'default'}
                    variant="outlined"
                    sx={{ height: 20, fontSize: '0.7rem' }}
                  />
                </Stack>
              </Tooltip>
            )}
          </Stack>
          {effectiveSchedule?.notes && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block', fontStyle: 'italic' }}>
              {effectiveSchedule.notes}
            </Typography>
          )}
        </Box>
      )}

      {loading && (
        <Typography variant="h6" align="center">
          Loading...
        </Typography>
      )}

      {!loading && (
        <List sx={{ flex: 1, overflow: 'auto', maxHeight: { xs: '60vh', md: 'unset' } }}>
          <ExpandableSection
            panel="student"
            label="Students"
            icon={<StudentsIcon />}
            items={categorizedData.students}
            isOpen={openPanel === 'student'}
            onToggle={onToggle}
            showMail={false}
            onTransferStudent={onTransferStudent}
            onDeleteStudent={onDeleteStudent}
          />
          <ExpandableSection
            panel="teacher"
            label="Teachers"
            icon={<TeacherIcon />}
            items={categorizedData.teachers}
            isOpen={openPanel === 'teacher'}
            onToggle={onToggle}
            showMail={true}
            onDeleteStudent={onDeleteStudent}
          />
          <ExpandableSection
            panel="gc"
            label="Gujarati Coordinators"
            icon={<GCIcon />}
            items={categorizedData.gcs}
            isOpen={openPanel === 'gc'}
            onToggle={onToggle}
            showMail={true}
            onDeleteStudent={onDeleteStudent}
          />
          <ExpandableSection
            panel="rgc"
            label="Regional Gujarati Coordinators"
            icon={<TeacherIcon />}
            items={categorizedData.rgcs}
            isOpen={openPanel === 'rgc'}
            onToggle={onToggle}
            showMail={true}
            onDeleteStudent={onDeleteStudent}
          />
        </List>
      )}
    </>
  );
};

const InfoItem: React.FC<{ icon: React.ReactElement; label: string }> = ({ icon, label }) => (
  <Stack direction="row" alignItems="center" spacing={0.5}>
    {React.cloneElement(icon, { sx: { fontSize: 16, color: 'text.secondary' } })}
    <Typography variant="body2" color="text.secondary" noWrap>
      {label}
    </Typography>
  </Stack>
);

export default ClassDetailsPanel;

