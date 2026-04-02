import React from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { SnackbarProvider } from '../common/components/SnackbarProvider';
import theme from './theme';

interface GcThemeProviderProps {
  children: React.ReactNode;
}

/**
 * Unified provider that wraps the app with:
 *  - MUI ThemeProvider (GcTheme)
 *  - CssBaseline (consistent cross-browser defaults + body background)
 *  - SnackbarProvider (global toast notifications via useSnackbar())
 */
const GcThemeProvider: React.FC<GcThemeProviderProps> = ({ children }) => (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <SnackbarProvider>
      {children}
    </SnackbarProvider>
  </ThemeProvider>
);

export default GcThemeProvider;
