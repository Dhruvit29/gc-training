import axios from 'axios';
import axiosInstance from '../config/axiosInstance';
import {
  CENTER_SCHEDULE_URL,
  CENTER_SCHEDULE_CLASSES_URL,
  CLASS_SCHEDULE_URL,
} from '../config/constants';
import { CenterSchedule, ClassEffectiveSchedule, ClassSchedule } from '../../common/types/types';

export interface ScheduleUpsertRequest {
  dayOfWeek: string;
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
  notes?: string;
}

function errorMessage(e: unknown, fallback: string): string {
  return axios.isAxiosError(e)
    ? (e.response?.data?.message ?? fallback)
    : fallback;
}

// ── Center schedule ───────────────────────────────────────────────────────────

export const getCenterSchedule = async (centerId: number): Promise<CenterSchedule | null> => {
  try {
    const response = await axiosInstance.get<CenterSchedule>(CENTER_SCHEDULE_URL(centerId));
    return response.data;
  } catch (e) {
    if (axios.isAxiosError(e) && e.response?.status === 404) return null;
    throw new Error(errorMessage(e, 'Failed to load center schedule'));
  }
};

export const upsertCenterSchedule = async (
  centerId: number,
  request: ScheduleUpsertRequest
): Promise<CenterSchedule> => {
  try {
    const response = await axiosInstance.put<CenterSchedule>(CENTER_SCHEDULE_URL(centerId), request);
    return response.data;
  } catch (e) {
    throw new Error(errorMessage(e, 'Failed to save center schedule'));
  }
};

export const deleteCenterSchedule = async (centerId: number): Promise<void> => {
  try {
    await axiosInstance.delete(CENTER_SCHEDULE_URL(centerId));
  } catch (e) {
    throw new Error(errorMessage(e, 'Failed to delete center schedule'));
  }
};

// ── Classes with effective schedule ──────────────────────────────────────────

export const getClassesWithEffectiveSchedule = async (
  centerId: number
): Promise<ClassEffectiveSchedule[]> => {
  try {
    const response = await axiosInstance.get<ClassEffectiveSchedule[]>(
      CENTER_SCHEDULE_CLASSES_URL(centerId)
    );
    return response.data;
  } catch (e) {
    throw new Error(errorMessage(e, 'Failed to load class schedules'));
  }
};

// ── Class schedule (overrides) ────────────────────────────────────────────────

export const getClassSchedule = async (teamId: number): Promise<ClassSchedule | null> => {
  try {
    const response = await axiosInstance.get<ClassSchedule>(CLASS_SCHEDULE_URL(teamId));
    return response.data;
  } catch (e) {
    if (axios.isAxiosError(e) && e.response?.status === 404) return null;
    throw new Error(errorMessage(e, 'Failed to load class schedule'));
  }
};

export const upsertClassSchedule = async (
  teamId: number,
  request: ScheduleUpsertRequest
): Promise<ClassSchedule> => {
  try {
    const response = await axiosInstance.put<ClassSchedule>(CLASS_SCHEDULE_URL(teamId), request);
    return response.data;
  } catch (e) {
    throw new Error(errorMessage(e, 'Failed to save class schedule'));
  }
};

export const deleteClassSchedule = async (teamId: number): Promise<void> => {
  try {
    await axiosInstance.delete(CLASS_SCHEDULE_URL(teamId));
  } catch (e) {
    throw new Error(errorMessage(e, 'Failed to delete class schedule'));
  }
};
