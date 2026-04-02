import axiosInstance from '../config/axiosInstance';
import { REGISTRATION_REPORT_URL } from '../config/constants';

export const fetchRegistrationReport = async (yearId: number) => {
  try {

    const response = await axiosInstance.get(REGISTRATION_REPORT_URL + '/' + yearId);
    return response.data;
  } catch (e) {
    console.log('Error fetching Registration report');
    throw new Error('Failed to fetch Registration report');
  }
};
