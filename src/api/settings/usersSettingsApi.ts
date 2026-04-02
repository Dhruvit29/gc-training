import axios from 'axios';
import axiosInstance from '../config/axiosInstance';
import { USERS_URL } from '../config/constants';
import { GcUser, PagedUsersResponse } from '../../common/types/types';

export const getUsersPaged = async (
  page: number,
  pageSize: number,
  search: string,
  signal?: AbortSignal
): Promise<PagedUsersResponse> => {
  try {
    const response = await axiosInstance.get<PagedUsersResponse>(`${USERS_URL}/paged`, {
      params: { page, size: pageSize, search },
      signal,
    });
    return response.data;
  } catch (e) {
    if (axios.isCancel(e)) throw e; // propagate cancellation as-is so callers can detect it
    const message = axios.isAxiosError(e)
      ? (e.response?.data?.message ?? 'Failed to load users')
      : 'Failed to load users';
    throw new Error(message);
  }
};

export const getUsers = async (): Promise<GcUser[]> => {
  try {
    const response = await axiosInstance.get<GcUser[]>(USERS_URL);
    return response.data;
  } catch (e) {
    const message = axios.isAxiosError(e)
      ? (e.response?.data?.message ?? 'Failed to load users')
      : 'Failed to load users';
    throw new Error(message);
  }
};

export const createUser = async (user: Omit<GcUser, 'userId'>): Promise<void> => {
  try {
    await axiosInstance.post(USERS_URL, { ...user, userId: 0 });
  } catch (e) {
    const message = axios.isAxiosError(e)
      ? (e.response?.data?.message ?? 'Failed to create user')
      : 'Failed to create user';
    throw new Error(message);
  }
};

export const updateUser = async (user: GcUser): Promise<void> => {
  try {
    await axiosInstance.post(USERS_URL, user);
  } catch (e) {
    const message = axios.isAxiosError(e)
      ? (e.response?.data?.message ?? 'Failed to update user')
      : 'Failed to update user';
    throw new Error(message);
  }
};

export const deleteUser = async (userId: number, hardDelete: boolean): Promise<void> => {
  try {
    await axiosInstance.delete(`${USERS_URL}/${userId}`, {
      params: { hardDelete },
    });
  } catch (e) {
    const message = axios.isAxiosError(e)
      ? (e.response?.data?.message ?? 'Failed to delete user')
      : 'Failed to delete user';
    throw new Error(message);
  }
};

export const recordLoginActivity = async (): Promise<void> => {
  try {
    await axiosInstance.post(`${USERS_URL}/login-activity`);
  } catch (e) {
    // Silently swallow — login tracking failure should not disrupt the user session
    console.warn('Failed to record login activity:', e);
  }
};
