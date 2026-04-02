import axiosInstance from '../config/axiosInstance';
import { API_URL } from '../config/constants';

const DISTRIBUTION_UPDATE_URL = API_URL + 'books/distribution/update';

export const updateDistributionList = async (
  registrationId: number,
  levelConfirmation?: string,
  bookDistributed?: string
) => {
  try {

    const response = await axiosInstance.post(DISTRIBUTION_UPDATE_URL, {
      registrationId,
      levelConfirmation,
      bookDistributed,
    });
    return response.data;
  } catch (e) {
    console.log('Error updateing distribution list');
    throw new Error('Failed to update distribution list');
  }
};
