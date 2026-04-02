import axiosInstance from '../config/axiosInstance';
import {
  BKMS_KARYAKARS_SYNC_URL,
  BKMS_REGISTRATIONS_SYNC_URL,
} from '../config/constants';

export const syncBkmsRegistrations = async (
  department: string,
  region: string,
  bkmsId: number,
  email: string,
  password: string
) => {
  try {
    const response = await axiosInstance.post(BKMS_REGISTRATIONS_SYNC_URL, {
      wing: department,
      regionCode: region,
      bkId: bkmsId,
      email: email,
      password: password,
    });
    return response.data;
  } catch (e) {
    console.log('Error syncing registrations:');
    throw new Error('Failed to sync registrations');
  }
};

export const syncBkmsKaryakars = async (
  bkmsId: number,
  email: string,
  password: string
) => {
  try {
    const response = await axiosInstance.post(BKMS_KARYAKARS_SYNC_URL, {
      bkId: bkmsId,
      email: email,
      password: password,
    });
    return response.data;
  } catch (e) {
    console.log('Error syncing karyakars:');
    throw new Error('Failed to sync karyakars');
  }
};
