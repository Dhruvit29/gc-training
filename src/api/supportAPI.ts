import { AxiosError } from 'axios';
import axiosInstance from './config/axiosInstance';
import { API_URL } from './config/constants';

const SUPPORT_URL = API_URL + 'support/inquiry';

export const supportAPI = async (
  inquiryTopic: string,
  subTopic: string,
  comment: string
): Promise<any> => {
  try {

    const requestBody = {
      inquiryTopic: inquiryTopic,
      inquirySubTopic: subTopic,
      comment: comment,
    };
    const response = await axiosInstance.post(SUPPORT_URL, requestBody, {
      headers: {
        'content-type': 'application/json',
      },
    });
    console.log('Successful Response: ', response.data);

    return response.data;
  } catch (e) {
    // Type checking for better error handling
    if (e instanceof AxiosError) {
      console.error('Axios error:', e.response ? e.response.data : e.message);
    } else if (e instanceof Error) {
      console.error('Error:', e.message);
    } else {
      console.error('Unknown error:', String(e));
    }
    throw e;
  }
};

export const fetchInquiries = async () => {
  try {

    const response = await axiosInstance.get(SUPPORT_URL);
    return response.data;
  } catch (e) {
    console.log('Error fetching inquiries:');
    throw new Error('Failed to fetch inquiry data');
  }
};

export const updateInquiries = async (
  inqId: string,
  assignedTo: string,
  inquiryStatus: string
) => {
  try {

    const response = await axiosInstance.post(SUPPORT_URL + '/update', {
      inqId: inqId,
      assignedTo: assignedTo,
      inquiryStatus: inquiryStatus,
    });
    return response.data;
  } catch (e) {
    console.log('Error updating inquiries:');
    throw new Error('Failed to update inquiry data');
  }
};
