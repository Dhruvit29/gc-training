import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit';
import { AppSetting, CalendarYear } from '../common/types/types';

interface AppSettingsState {
  settings: AppSetting[];
  calendarYears: CalendarYear[];
  settingsLoaded: boolean;
  calendarYearsLoaded: boolean;
}

const initialState: AppSettingsState = {
  settings: [],
  calendarYears: [],
  settingsLoaded: false,
  calendarYearsLoaded: false,
};

const appSettingsSlice = createSlice({
  name: 'appSettings',
  initialState,
  reducers: {
    setSettings: (state, action: PayloadAction<AppSetting[]>) => {
      state.settings = action.payload;
      state.settingsLoaded = true;
    },
    setCalendarYears: (state, action: PayloadAction<CalendarYear[]>) => {
      state.calendarYears = action.payload;
      state.calendarYearsLoaded = true;
    },
    updateSettingValue: (
      state,
      action: PayloadAction<{ settingsId: number; settingsValue: string }>
    ) => {
      const setting = state.settings.find(
        (s) => s.settingsId === action.payload.settingsId
      );
      if (setting) {
        setting.settingsValue = action.payload.settingsValue;
      }
    },
    resetSettings: () => {
      return { ...initialState };
    },
  },
});

export const { setSettings, setCalendarYears, updateSettingValue, resetSettings } = appSettingsSlice.actions;

// Selectors
export const selectAllSettings = (state: { appSettings: AppSettingsState }): AppSetting[] =>
  state.appSettings.settings ?? [];

export const selectSettingsLoaded = (state: { appSettings: AppSettingsState }): boolean =>
  state.appSettings.settingsLoaded && state.appSettings.calendarYearsLoaded;

export const selectCalendarYears = (state: { appSettings: AppSettingsState }): CalendarYear[] =>
  state.appSettings.calendarYears ?? [];

// Provide a cached, memoized selector factory for selecting a setting by name.
// Returning a new function each render can cause components to re-run subscriptions
// and contribute to render loops; caching ensures the same selector instance is
// reused for the same name across renders.
const settingByNameSelectorCache = new Map<string, (state: { appSettings: AppSettingsState }) => AppSetting | undefined>();

export const selectSettingByName = (name: string) => {
  let sel = settingByNameSelectorCache.get(name);
  if (!sel) {
    sel = createSelector(selectAllSettings, (settings) =>
      settings.find((s) => s.settingsName === name)
    );
    settingByNameSelectorCache.set(name, sel);
  }
  return sel;
};

// Memoized selectors to avoid returning new arrays on each call (prevents excessive re-renders)
export const selectGradingSettings = createSelector(
  selectAllSettings,
  (settings) => settings.filter((s) => s.settingsCategoryName === 'grading')
);

export const selectGeneralSettings = createSelector(
  selectAllSettings,
  (settings) => settings.filter((s) => s.settingsCategoryName === 'general')
);

export const selectRegistrationSettings = createSelector(
  selectAllSettings,
  (settings) => settings.filter((s) => s.settingsCategoryName === 'registration')
);

export default appSettingsSlice.reducer;
