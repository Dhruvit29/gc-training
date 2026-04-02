import axiosInstance from '../config/axiosInstance';
import { GRADES_SAVE_URL } from '../config/constants';

export const saveGrades = async (
  vAssignmentId: number,
  vClassId: number,
  vGrades: { userId: number; points: number }[]
) => {
  try {

    const response = await axiosInstance.post(GRADES_SAVE_URL, {
      assignmentId: vAssignmentId,
      classId: vClassId,
      userPoints: vGrades,
    });
    return response.data;
  } catch (e) {
    console.log('Error saving grades');
    throw new Error('Failed to save grades data');
  }
};
