import axiosInstance from '../config/axiosInstance';
import axios from 'axios';
import {
  BK_ROLES_URL,
  KARYAKAR_DELETE_URL,
  KARYAKARS_URL,
  USERS_KARYAKARS_URL,
} from '../config/constants';
import { BkRole } from '../../common/types/types';
import { Karyakar } from '../../common/types/types';

export const getKaryakars = async () => {
  try {

    const response = await axiosInstance.get(KARYAKARS_URL);
    return response.data;
  } catch (e) {
    console.log('Error getting karyakars:');
    throw new Error('Failed to get karyakar data');
  }
};

export const getKaryakarsByRegion = async (regionId: number) => {
  try {

    const response = await axiosInstance.get(KARYAKARS_URL + '/' + regionId);
    return response.data;
  } catch (e) {
    console.log('Error getting karyakars:');
    throw new Error('Failed to get karyakar data');
  }
};

export const searchKaryakars = async () => {
  try {

    const response = await axiosInstance.get(USERS_KARYAKARS_URL);
    return response.data;
  } catch (e) {
    console.log('Error getting karyakars:');
    throw new Error('Failed to get karyakars data');
  }
};

export const saveKaryakar = async (karyakar: Karyakar) => {
  try {

    const response = await axiosInstance.post(KARYAKARS_URL, karyakar);
    return response.data;
  } catch (e) {
    console.log('Error updating inquiries:');
    throw new Error('Failed to update inquiry data');
  }
};

export const deleteKaryakar = async (userId: number) => {
  try {

    const response = await axiosInstance.post(
      KARYAKAR_DELETE_URL + '?userId=' + userId
    );
    return response.data;
  } catch (e) {
    console.log('Error updating inquiries:');
    throw new Error('Failed to update inquiry data');
  }
};

export const getBkRoles = async (): Promise<BkRole[]> => {
  try {
    const response = await axiosInstance.get(BK_ROLES_URL);
    return response.data;
  } catch (e) {
    const message = axios.isAxiosError(e) ? e.response?.data?.message ?? e.message : 'Failed to fetch roles';
    throw new Error(message);
  }
};
