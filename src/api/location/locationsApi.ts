import { AxiosError } from 'axios';
import axiosInstance from '../config/axiosInstance';
import { REGIONS_URL, CENTERS_URL } from '../config/constants';
import { Center } from '../../common/types/types';

function getApiErrorMessage(e: unknown, fallback: string): string {
  if (e instanceof AxiosError && e.response?.data) {
    const msg = (e.response.data as { message?: string }).message;
    if (msg) return msg;
  }
  return fallback;
}

export const fetchRegions = async () => {
  try {

    const response = await axiosInstance.get(REGIONS_URL);
    return response.data;
  } catch (e) {
    console.log('Error fetching regions:');
    throw new Error('Failed to fetch regions.');
  }
};

export const fetchCentersByRegion = async (regionId: number) => {
  try {

    const response = await axiosInstance.get(CENTERS_URL + '/' + regionId);
    return response.data;
  } catch (e) {
    console.log('Error fetching centers for region:' + regionId);
    throw new Error('Failed to fetch centers for region: ' + regionId);
  }
};

export const fetchAllCenters = async () => {
  try {

    const response = await axiosInstance.get(CENTERS_URL);
    return response.data;
  } catch (e) {
    console.log('Error fetching centers:');
    throw new Error('Failed to fetch centers.');
  }
};

export const createCenter = async (
  centerName: string,
  code: string,
  regionId: number
): Promise<Center> => {
  try {
    const response = await axiosInstance.post<Center>(CENTERS_URL, {
      centerName,
      code,
      regionId,
    });
    return response.data;
  } catch (e) {
    console.error('createCenter error:', e);
    throw new Error(getApiErrorMessage(e, 'Failed to create center.'));
  }
};
