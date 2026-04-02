import { useQuery } from '@tanstack/react-query';
import { fetchGradingDataByTeam } from '../../../api/reports/gradingApi';
import { GradeReport, StudentRecordForClass } from '../../../common/types/types';

// ---------------------------------------------------------------------------
// Return shape
// ---------------------------------------------------------------------------

export interface ClassStats {
  /** Fall attendance % (0–100), averaged across all students in the class */
  fallAttendancePct: number;
  /** % of students whose fall grades have been entered (fallTotal > 0) */
  fallGradesPct: number;
  /** Spring attendance % (0–100), averaged across all students */
  springAttendancePct: number;
  /** % of students whose spring grades have been entered (springTotal > 0) */
  springGradesPct: number;
  /** Number of students who have not yet received a spring written exam score */
  examPending: number;
  /** Table-ready rows mapped from the grade report response */
  tableData: StudentRecordForClass[];
  isLoading: boolean;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const avg = (nums: number[]) =>
  nums.length === 0
    ? 0
    : Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);

const pct = (part: number, total: number) =>
  total === 0 ? 0 : Math.round((part / total) * 100);

/** Map a GradeReport record to the flat StudentRecordForClass used by the grade table. */
const toStudentRecord = (r: GradeReport): StudentRecordForClass => ({
  BKID: parseInt(r.user.bkId, 10) || 0,
  Name: r.user.userName,
  Center: r.center?.centerName ?? '',
  Qz1: r.grades.quiz1,
  Qz2: r.grades.quiz2,
  Orl1: r.grades.fallOral,
  FTExam: r.grades.fallWritten,
  Qz3: r.grades.quiz3,
  Qz4: r.grades.quiz4,
  QRL2: r.grades.springOral,
  STExam: r.grades.springWritten,
  FTTotal: r.grades.fallTotal,
  STTotal: r.grades.springTotal,
  Total: r.grades.total,
  Percent: r.grades.total != null ? `${r.grades.total}` : '0',
});

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Fetches grade reports for a class and derives semester-split KPI stats.
 *
 * @param classId - The team/class ID to load stats for, or null to skip fetching.
 */
const useClassStats = (classId: number | null): ClassStats => {
  const { data: reports = [], isLoading } = useQuery<GradeReport[]>({
    queryKey: ['class-grades', classId],
    queryFn: () => fetchGradingDataByTeam(classId!),
    enabled: classId !== null,
  });

  const fallAttendancePct = avg(reports.map((r) => r.grades.fallAttendance ?? 0));
  const springAttendancePct = avg(reports.map((r) => r.grades.springAttendance ?? 0));

  const fallGradesPct = pct(
    reports.filter((r) => (r.grades.fallTotal ?? 0) > 0).length,
    reports.length
  );
  const springGradesPct = pct(
    reports.filter((r) => (r.grades.springTotal ?? 0) > 0).length,
    reports.length
  );

  // Students whose spring written exam has not been graded yet
  const examPending = reports.filter((r) => (r.grades.springWritten ?? 0) === 0).length;

  const tableData = reports.map(toStudentRecord);

  return {
    fallAttendancePct,
    fallGradesPct,
    springAttendancePct,
    springGradesPct,
    examPending,
    tableData,
    isLoading,
  };
};

export default useClassStats;
