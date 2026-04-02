import axios, { AxiosInstance } from 'axios';
import { API_URL } from './constants';
import { getAccessToken } from './util';

/**
 * Shared axios instance for all gc-api backend calls.
 *
 * Attaches the MSAL Bearer token automatically on every request, eliminating
 * the need to set `axios.defaults.headers.common['Authorization']` before each
 * individual call (which was a global mutation and not thread-safe when
 * multiple concurrent requests are in-flight).
 *
 * Usage:
 *   import axiosInstance from '../config/axiosInstance';
 *   const response = await axiosInstance.get(URL);
 */
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

export default axiosInstance;
