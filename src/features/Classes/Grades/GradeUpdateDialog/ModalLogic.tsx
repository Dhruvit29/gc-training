import { useState, useMemo, useCallback } from 'react';
import { StudentGrades } from '../../../../common/types/types';

export type Term = 'fall' | 'spring';
export type GradeCategory = 'homework' | 'quiz' | 'oral' | 'written';
export type HomeworkOption =
  | 'hw1'
  | 'hw2'
  | 'hw3'
  | 'hw4'
  | 'hw5'
  | 'hw6'
  | 'hw7'
  | 'hw8'
  | 'hw9'
  | 'hw10';
export const homeworkLabels: Record<HomeworkOption, string> = {
  hw1: 'HW-Class(1-3)',
  hw2: 'HW-Class(4-6)',
  hw3: 'HW-Class(7-9)',
  hw4: 'HW-Class(10-12)',
  hw5: 'HW-Class(13+)',
  hw6: 'HW-Class(1-3)',
  hw7: 'HW-Class(4-6)',
  hw8: 'HW-Class(7-9)',
  hw9: 'HW-Class(10-12)',
  hw10: 'HW-Class(13+)',
};

export type QuizOption = 'quiz1' | 'quiz2' | 'quiz3' | 'quiz4';

export interface TableRow {
  userId: number;
  bkId: string;
  userName: string;
  grade: number;
}

export const getMaxPoints = (category: GradeCategory): number => {
  switch (category) {
    case 'homework':
      return 10;
    case 'quiz':
      return 20;
    case 'oral':
      return 10;
    case 'written':
      return 30;
    default:
      return 0;
  }
};

export const getHomeworkOptions = (term: Term): HomeworkOption[] => {
  return term === 'fall'
    ? ['hw1', 'hw2', 'hw3', 'hw4', 'hw5']
    : ['hw6', 'hw7', 'hw8', 'hw9', 'hw10'];
};

export const getQuizOptions = (term: Term): QuizOption[] => {
  return term === 'fall' ? ['quiz1', 'quiz2'] : ['quiz3', 'quiz4'];
};

export const getAssignmentId = (
  term: Term,
  category: GradeCategory,
  homeworkOption: HomeworkOption,
  quizOption: QuizOption
): number | null => {
  const map: Record<string, number> = {
    hw_1: 1,
    hw_2: 2,
    hw_3: 3,
    hw_4: 4,
    hw_5: 5,
    hw_6: 6,
    hw_7: 7,
    hw_8: 8,
    hw_9: 9,
    hw_10: 10,
    quiz_1: 11,
    quiz_2: 12,
    quiz_3: 13,
    quiz_4: 14,
    fall_oral: 15,
    spring_oral: 16,
    fall_written: 17,
    spring_written: 18,
  };

  switch (category) {
    case 'homework':
      return map[homeworkOption.replace('hw', 'hw_')];
    case 'quiz':
      return map[quizOption.replace('quiz', 'quiz_')];
    case 'oral':
      return map[`${term}_oral`];
    case 'written':
      return map[`${term}_written`];
    default:
      return null;
  }
};

export const useGradesLogic = (
  studentGrades: StudentGrades[],
  term: Term,
  category: GradeCategory | '',
  homeworkOption: HomeworkOption,
  quizOption: QuizOption
) => {
  const [tableData, setTableData] = useState<TableRow[]>([]);
  const [originalTableData, setOriginalTableData] = useState<TableRow[]>([]);

  const getCurrentGrade = useCallback(
    (student: StudentGrades): number => {
      if (!category) return 0;

      const { grades } = student;

      switch (category) {
        case 'homework':
          if (term === 'fall') {
            const hw = grades.fallHw?.find((h) => h.hw === homeworkOption);
            return hw?.points || 0;
          } else {
            const hw = grades.springHw?.find((h) => h.hw === homeworkOption);
            return hw?.points || 0;
          }
        case 'quiz':
          return grades[quizOption] || 0;
        case 'oral':
          return term === 'fall'
            ? grades.fallOral || 0
            : grades.springOral || 0;
        case 'written':
          return term === 'fall'
            ? grades.fallWritten || 0
            : grades.springWritten || 0;
        default:
          return 0;
      }
    },
    [category, term, homeworkOption, quizOption]
  );

  const hasUnsavedChanges = useMemo(() => {
    return JSON.stringify(tableData) !== JSON.stringify(originalTableData);
  }, [tableData, originalTableData]);

  const updateTableData = useCallback(() => {
    if (studentGrades && studentGrades.length > 0 && category) {
      const newTableData: TableRow[] = studentGrades.map((student) => {
        const currentGrade = getCurrentGrade(student);
        return {
          userId: student.user.userId,
          bkId: student.user.bkId,
          userName: student.user.displayName,
          grade: currentGrade,
        };
      });
      setTableData(newTableData);
      setOriginalTableData(newTableData);
    } else {
      setTableData([]);
      setOriginalTableData([]);
    }
  }, [studentGrades, getCurrentGrade, category]);

  const handleGradeChange = (userId: number, newValue: string) => {
    if (newValue === '') {
      setTableData((prev) =>
        prev.map((row) => (row.userId === userId ? { ...row, grade: 0 } : row))
      );
      return;
    }

    const numValue = parseFloat(newValue);
    if (isNaN(numValue)) return;

    const maxPoints = getMaxPoints(category as GradeCategory);
    if (numValue > maxPoints || numValue < 0) return;

    if ((numValue * 2) % 1 !== 0) return;

    setTableData((prev) =>
      prev.map((row) =>
        row.userId === userId ? { ...row, grade: numValue } : row
      )
    );
  };

  const getUpdatedGrades = () => {
    if (!category) return studentGrades;
    return studentGrades.map((student) => {
      const tableRow = tableData.find(
        (row) => row.userId === student.user.userId
      );
      if (!tableRow) {
        return student;
      }
      const updatedStudent = { ...student };
      const newGrade = tableRow.grade;
      switch (category) {
        case 'homework':
          if (term === 'fall') {
            updatedStudent.grades.fallHw = updatedStudent.grades.fallHw?.map(
              (hw) =>
                hw.hw === homeworkOption ? { ...hw, points: newGrade } : hw
            );
          } else {
            updatedStudent.grades.springHw =
              updatedStudent.grades.springHw?.map((hw) =>
                hw.hw === homeworkOption ? { ...hw, points: newGrade } : hw
              );
          }
          break;
        case 'quiz':
          updatedStudent.grades[quizOption] = newGrade;
          break;
        case 'oral':
          if (term === 'fall') {
            updatedStudent.grades.fallOral = newGrade;
          } else {
            updatedStudent.grades.springOral = newGrade;
          }
          break;
        case 'written':
          if (term === 'fall') {
            updatedStudent.grades.fallWritten = newGrade;
          } else {
            updatedStudent.grades.springWritten = newGrade;
          }
          break;
      }
      return updatedStudent;
    });
  };

  const getChangedGrades = () => {
    return tableData
      .filter((row, idx) => row.grade !== originalTableData[idx]?.grade)
      .map((row) => ({
        userId: row.userId,
        points: row.grade,
      }));
  };
  return {
    tableData,
    originalTableData,
    hasUnsavedChanges,
    handleGradeChange,
    updateTableData,
    getUpdatedGrades,
    getChangedGrades,
  };
};

