import {
  StudentAttendance,
  TeamAttendance,
  TeamStudent,
} from '../../../../common/types/types';

export const getAttendanceStatusByUserId = (
  studentAttendances: StudentAttendance[],
  userId: number,
) => {
  const attendance = studentAttendances?.find((s) => s.userId === userId);
  return attendance?.isPresent ?? 0;
};

export const getAttendanceStatusByUserIdAndClassNum = (
  teamAttendances: TeamAttendance[],
  userId: number,
  classNum: number,
) => {
  const teamAttendance = teamAttendances?.find((t) => t.classNum === classNum);
  const studentAttendances = teamAttendance?.attendanceStatus?.find(
    (s) => s.userId === userId,
  );
  return studentAttendances?.isPresent.toString() ?? '0';
};

export const getFilteredStudents = (unFilteredStudents: TeamStudent[]) => {
  return unFilteredStudents
    ?.filter((s) => s.role == null)
    .sort((a, b) => a.displayName.localeCompare(b.displayName));
};

export const getTeamAttendanceByClassNum = (
  teamAttendances: TeamAttendance[],
  classNum: number,
) => {
  const teamAttendance = teamAttendances.find((ta) => ta.classNum === classNum);
  return teamAttendance;
};

export const getStudentAttendancesTeamAttendance = (
  teamAttendance: TeamAttendance[],
  classNum: number,
) => {
  const attendance = teamAttendance?.find((t) => t.classNum === classNum);
  return attendance?.attendanceStatus || [];
};

export const getLastPendingAttendance = (
  teamAttendances: TeamAttendance[],
  totalStudents: number,
) => {
  for (const teamAttendance of teamAttendances) {
    if (teamAttendance.attendanceStatus.length < totalStudents) {
      return teamAttendance;
    }
  }
  return null;
};
