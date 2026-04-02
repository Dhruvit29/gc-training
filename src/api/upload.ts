import axiosInstance from './config/axiosInstance';
import { API_URL } from './config/constants';

const UPLOAD_URL = API_URL + 'bk/registrations/upload';

export const uploadCSVFile = async (file: File): Promise<boolean> => {
  try {
    console.log(UPLOAD_URL);
    const formData = new FormData();
    formData.append('file', file);
    await axiosInstance.post(UPLOAD_URL, formData, {
      headers: {
        'content-type': 'multipart/form-data',
      },
    });
    return true;
  } catch (e) {
    // console.error('Error uploading file:', error);
    console.log('Inside catch block');
    return false;
  }
};
