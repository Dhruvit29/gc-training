import axiosInstance from './config/axiosInstance';
import { API_URL } from './config/constants';

const TRAINING_URL = API_URL + 'users/trainings';
export const updateTrainingData = async (
  trainingId: string,
  moduleId: string,
  status: string
) => {
  try {
    const response = await axiosInstance.post(TRAINING_URL, {
      trainingId: trainingId,
      moduleId: moduleId,
      status: status,
    });
    return response.data;
  } catch (e) {
    console.log('Error saving grades:');
    throw new Error('Failed to save grading data');
  }
};
