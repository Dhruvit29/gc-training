import axiosInstance from '../config/axiosInstance';
import { FEATURE_ROLES_SAVE, FEATURE_ROLES_URL } from '../config/constants';

export const getFeatureRoles = async () => {
  try {

    const response = await axiosInstance.get(FEATURE_ROLES_URL);
    return response.data;
  } catch (e) {
    console.log('Error getting feature roles:');
    throw new Error('Failed to get feature roles data');
  }
};

export const saveFeatureRoles = async (
  roleId: number,
  features: { featureId: number; enabled: number }[]
) => {
  try {
    const response = await axiosInstance.post(FEATURE_ROLES_SAVE, {
      roleId,
      features,
    });
    return response.data;
  } catch (e) {
    console.log('Error saving feature roles:', e);
    throw new Error('Failed to save feature roles data');
  }
};
