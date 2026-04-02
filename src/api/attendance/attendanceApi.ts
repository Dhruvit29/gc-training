import axiosInstance from '../config/axiosInstance';
import { ATTENDANCE_URL, USER_TEAMS_URL } from '../config/constants';
import { TeamStudent } from '../../common/types/types';

export const fetchUserTeams = async () => {
  try {

    const response = await axiosInstance.get(USER_TEAMS_URL);
    return response.data;
  } catch (e) {
    console.log('Error fetching user teams:');
    throw new Error('Failed to fetch user teams');
  }
};

export const fetchStudentsByTeams = async (
  teamId: number
): Promise<TeamStudent[]> => {
  try {

    const response = await axiosInstance.get(
      ATTENDANCE_URL + '/teams/' + teamId + '/users'
    );
    return response.data;
  } catch (e) {
    console.log('Error fetching students by teams: [Team Id: ' + teamId + ']');
    throw new Error('Failed to fetch students by teams');
  }
};

export const fetchStudentAttendanceByTeams = async (teamId: number) => {
  try {

    const response = await axiosInstance.get(
      ATTENDANCE_URL + '/teams/' + teamId + '/user-attendance'
    );
    return response.data;
  } catch (e) {
    console.log(
      'Error fetching students attendance by teams: [Team Id: ' + teamId + ']'
    );
    throw new Error('Failed to fetch students attendance by teams');
  }
};

export const fetchUserAttendance = async (teamId: number, userId: string) => {
  try {

    const response = await axiosInstance.get(
      ATTENDANCE_URL + '/teams/' + teamId + '/users/' + userId
    );
    return response.data;
  } catch (e) {
    console.log('Error fetching user attendances:');
    throw new Error('Failed to fetch user attendances');
  }
};

export const saveAttendance = async (
  userId: number,
  teamId: number,
  classNum: string,
  isPresent: number,
  classDate: string
) => {
  try {

    const response = await axiosInstance.post(ATTENDANCE_URL + '/save', {
      userId: userId,
      teamId: teamId,
      classNum: classNum,
      isPresent: isPresent,
      classDate: classDate,
    });
    return response.data;
  } catch (e) {
    console.log(
      'Error fetching students attendance by teams: [Team Id: ' + teamId + ']'
    );
    throw new Error('Failed to fetch students attendance by teams');
  }
};

export const updateAttendanceDate = async (
  classId: number,
  classNum: number,
  classDate: string
) => {
  try {

    const response = await axiosInstance.post(ATTENDANCE_URL + '/update-date', {
      classId: classId,
      classNum: classNum,
      classDate: classDate,
    });
    return response.data;
  } catch (e) {
    console.log(
      'Error saving attendance for class: [Class Id: ' + classId + ']'
    );
    throw new Error('Failed to update attendance date');
  }
};
