import axiosInstance from '../config/axiosInstance';
import {
  ADD_CLASS_MEMEBER,
  CREATE_SINGLE_CLASS,
  GENERATE_CLASSES,
  REMOVE_CLASS_MEMEBER,
  TRANSFER_CLASS_MEMBER,
} from '../config/constants';

export const createClasses = async () => {
  try {

    const response = await axiosInstance.get(GENERATE_CLASSES);
    return response.data;
  } catch (e) {
    console.log('Error creating classes:');
    throw new Error('Failed to create classes.');
  }
};

export const addClassMember = async (
  vTeamId: number,
  vUserId: number,
  vRole: string,
  vMemberRole: string
) => {
  try {

    const response = await axiosInstance.post(ADD_CLASS_MEMEBER, {
      teamId: vTeamId,
      userId: vUserId,
      role: vRole,
      memberRole: vMemberRole,
    });
    return response.data;
  } catch (e) {
    console.log('Error saving member:');
    throw new Error('Failed to save class member.');
  }
};

export const removeClassMember = async (
  vTeamId: number,
  vUserId: number,
  vRole: string,
  vMemberRole: string
) => {
  try {

    const response = await axiosInstance.post(REMOVE_CLASS_MEMEBER, {
      teamId: vTeamId,
      userId: vUserId,
      role: vRole,
      memberRole: vMemberRole,
    });
    return response.data;
  } catch (e) {
    console.log('Error deleting member:');
    throw new Error('Failed to delete class member.');
  }
};

export const transferClassMember = async (
  vUserId: number,
  vOldClassId: number,
  vNewClassId: number
) => {
  try {
    const response = await axiosInstance.post(TRANSFER_CLASS_MEMBER, {
      userId: vUserId,
      classId: vOldClassId,
      newClassId: vNewClassId,
    });
    return response.data;
  } catch (e) {
    console.log('Error transferring member:');
    throw new Error('Failed to transfer class member.');
  }
};

export const createSingleClass = async (
  vDepartment: string,
  vRegionCode: string,
  vCenterCode: string | null,
  vLevel: string
) => {
  try {
    const response = await axiosInstance.post(CREATE_SINGLE_CLASS, {
      department: vDepartment,
      regionCode: vRegionCode,
      centerCode: vCenterCode,
      level: vLevel,
    });
    return response.data;
  } catch (e) {
    console.log('Error creating singleclass:');
    throw new Error('Failed to create single class.');
  }
};
