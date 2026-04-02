import axiosInstance from '../config/axiosInstance';
import {
  CLASS_GRADES_REPORT,
  CLASS_GRADES_REPORTS_ZIP,
  CLASS_GRADES_RESULTS,
  GENERATE_GRADES_REPORT_PDFS,
  GRADES_REPORT_URL,
  RESULTS_REPORT_URL,
} from '../config/constants';

export const fetchGradingDataByTeam = async (teamId: number) => {
  try {

    const response = await axiosInstance.get(GRADES_REPORT_URL + '/' + teamId);
    return response.data;
  } catch (e) {
    console.log('Error fetching grades:');
    throw new Error('Failed to fetch grading data');
  }
};

export const generateGradeReport = async (
  classId: number,
  reportType: string,
  term: string,
  userId: number
) => {
  try {

    const response = await axiosInstance.post(
      CLASS_GRADES_REPORT,
      {
        regionId: null,
        department: null,
        reportType: reportType,
        term: term,
        classId: classId,
        userId: userId,
      },
      { responseType: 'arraybuffer' }
    );
    return response;
  } catch (e) {
    console.log('Error generating class grades report');
    throw new Error('Failed to generate class grades report');
  }
};

export const fetchAllGradingData = async () => {
  try {

    const response = await axiosInstance.get(GRADES_REPORT_URL);
    return response.data;
  } catch (e) {
    console.log('Error fetching grades:');
    throw new Error('Failed to fetch grading data');
  }
};

export const generateGradingPdfs = async () => {
  try {

    const response = await axiosInstance.post(GENERATE_GRADES_REPORT_PDFS);
    return response.data;
  } catch (e) {
    console.log('Error generating Pdfs:');
    throw new Error('Failed to generate Pdfs');
  }
};

export const populateResultsFromGradingData = async () => {
  try {

    const response = await axiosInstance.get(CLASS_GRADES_RESULTS + '/2');
    return response.data;
  } catch (e) {
    console.log('Error populating results:');
    throw new Error('Failed to populate reults from grades');
  }
};

export const downloadGradingPdfsZipArchive = async (
  classId: number,
  className: string
) => {
  try {

    await axiosInstance
      .get(CLASS_GRADES_REPORTS_ZIP + '/' + classId, {
        responseType: 'arraybuffer',
      })
      .then((response) => {
        const blob = new Blob([response.data], {
          type: 'application/zip',
        });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${className}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      });
  } catch (e) {
    console.log('Error fetching grades:');
    throw new Error('Failed to fetch grading data');
  }
};

export const fetchGradingReport = async (yearId: number) => {
  try {

    const response = await axiosInstance.get(RESULTS_REPORT_URL + '/' + yearId);
    return response.data;
  } catch (e) {
    console.log('Error fetching grading report');
    throw new Error('Failed to fetch grading report');
  }
};
