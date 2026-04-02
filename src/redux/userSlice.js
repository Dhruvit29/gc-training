import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  profile: {},
  regions: [],
  featureAccess: {},
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUserProfile: (state, action) => {
      state.profile = action.payload;
    },
    setRegions: (state, action) => {
      state.regions = action.payload;
    },
    setFeatureAccess: (state, action) => {
      state.featureAccess = action.payload;
    },
    logout: () => {
      return { ...initialState };
    },
  },
});

export const getUserProfile = (state) => {
  return state.user.profile;
};
export const getRegions = (state) => {
  return state.user.regions;
};
export const featureAccess = (state) => {
  return state.user.featureAccess;
};

export const { setUserProfile, logout, setRegions, setFeatureAccess } =
  userSlice.actions;
export default userSlice.reducer;
