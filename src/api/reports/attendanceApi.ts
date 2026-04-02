import axiosInstance from '../config/axiosInstance';
import { ATTENDANCE_REPORT_URL } from '../config/constants';

export const fetchAttendanceReport = async () => {
  try {

    const response = await axiosInstance.get(ATTENDANCE_REPORT_URL);
    return response.data;
  } catch (e) {
    console.log('Error fetching Attendance report');
    throw new Error('Failed to fetch Attendance report');
  }
};
