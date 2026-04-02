import axiosInstance from '../config/axiosInstance';
import { GC_REGISTRATIONS_URL, GC_REGISTRATION_CUTOFF_URL } from '../config/constants';

export const fetchRegistrations = async () => {
  try {
    const response = await axiosInstance.get(GC_REGISTRATIONS_URL);
    return response.data;
  } catch (e) {
    console.log('Error fetching registrations:');
    throw new Error('Failed to fetch registration data');
  }
};

export const applyRegistrationCutoff = async (
  type: string,
  number: number
): Promise<number> => {
  try {
    const response = await axiosInstance.post(GC_REGISTRATION_CUTOFF_URL, {
      type,
      number,
    });
    return response.data;
  } catch (e) {
    console.log('Error applying registration cutoff:');
    throw new Error('Failed to apply registration cutoff');
  }
};
