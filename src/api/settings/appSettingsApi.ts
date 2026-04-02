import axios from 'axios';
import axiosInstance from '../config/axiosInstance';
import { CALENDAR_YEARS_URL, SETTINGS_URL } from '../config/constants';
import { AppSetting, CalendarYear } from '../../common/types/types';

export const getAppSettings = async (): Promise<AppSetting[]> => {
  try {
    const response = await axiosInstance.get<AppSetting[]>(SETTINGS_URL);
    return response.data;
  } catch (e) {
    const message = axios.isAxiosError(e)
      ? (e.response?.data?.message ?? 'Failed to load settings')
      : 'Failed to load settings';
    throw new Error(message);
  }
};

export const getCalendarYears = async (): Promise<CalendarYear[]> => {
  try {
    const response = await axiosInstance.get<CalendarYear[]>(CALENDAR_YEARS_URL);
    return response.data;
  } catch (e) {
    const message = axios.isAxiosError(e)
      ? (e.response?.data?.message ?? 'Failed to load calendar years')
      : 'Failed to load calendar years';
    throw new Error(message);
  }
};

export const updateAppSetting = async (
  settingsId: number,
  settingsValue: string
): Promise<void> => {
  try {
    await axiosInstance.put(`${SETTINGS_URL}/${settingsId}`, { settingsValue });
  } catch (e) {
    const message = axios.isAxiosError(e)
      ? (e.response?.data?.message ?? 'Failed to update setting')
      : 'Failed to update setting';
    throw new Error(message);
  }
};
