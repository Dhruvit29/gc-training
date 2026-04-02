import axiosInstance from '../config/axiosInstance';
import { BOOKS_SUMMARY_URL } from '../config/constants';

export const fetchBookSummaryData = async () => {
  try {

    const response = await axiosInstance.get(BOOKS_SUMMARY_URL);
    return response.data;
  } catch (e) {
    console.log('Error fetching books shipping summary:');
    throw new Error('Failed to fetch books shipping summary data');
  }
};

export const updateBookSummaryData = async (
  yearId: number,
  calendarYear: string,
  batch: string,
  clusterId: number,
  clusterName: string,
  clusterAddress: string,
  clusterLeadId: number,
  clusterLeadName: string,
  clusterLeadPhone: string,
  vicharanSant: string,
  eboxes: number,
  iboxes: number,
  orderDate: string,
  shippedDate: string,
  trackingNumber: string,
  receivedClusterDate: string,
  verified: string
) => {
  try {

    const response = await axiosInstance.post(BOOKS_SUMMARY_URL + '/update', {
      yearId: yearId,
      calendarYear: calendarYear,
      batch: batch,
      clusterId: clusterId,
      clusterName: clusterName,
      clusterAddress: clusterAddress,
      clusterLeadId: clusterLeadId,
      clusterLeadName: clusterLeadName,
      clusterLeadPhone: clusterLeadPhone,
      vicharanSant: vicharanSant,
      eboxes: eboxes,
      iboxes: iboxes,
      orderDate: orderDate,
      shippedDate: shippedDate,
      trackingNumber: trackingNumber,
      receivedClusterDate: receivedClusterDate,
      verified: verified,
    });
    return response.data;
  } catch (e) {
    console.log('Error saving grades:');
    throw new Error('Failed to save grading data');
  }
};
