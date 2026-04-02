import React, { createContext, useCallback, useContext, useState } from 'react';
import { Alert, AlertColor, Snackbar } from '@mui/material';

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface SnackbarContextValue {
  showSnackbar: (message: string, severity?: AlertColor) => void;
}

const SnackbarContext = createContext<SnackbarContextValue | null>(null);

/**
 * Returns the snackbar trigger function from the nearest SnackbarProvider.
 * Throws if called outside of a SnackbarProvider.
 */
export const useSnackbar = (): SnackbarContextValue => {
  const ctx = useContext(SnackbarContext);
  if (!ctx) throw new Error('useSnackbar must be used within a SnackbarProvider');
  return ctx;
};

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

interface SnackbarState {
  open: boolean;
  message: string;
  severity: AlertColor;
}

interface SnackbarProviderProps {
  children: React.ReactNode;
  autoHideDuration?: number;
}

/**
 * Wraps children with a shared MUI Snackbar so any descendant can call
 * `useSnackbar().showSnackbar(message, severity)` to display a toast.
 *
 * A single snackbar is shown at a time; a new call replaces any in-flight one.
 * Auto-dismisses after `autoHideDuration` ms (default 5 000).
 */
export const SnackbarProvider: React.FC<SnackbarProviderProps> = ({
  children,
  autoHideDuration = 5000,
}) => {
  const [state, setState] = useState<SnackbarState>({
    open: false,
    message: '',
    severity: 'info',
  });

  const showSnackbar = useCallback((message: string, severity: AlertColor = 'info') => {
    setState({ open: true, message, severity });
  }, []);

  const handleClose = (_event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') return;
    setState((prev) => ({ ...prev, open: false }));
  };

  return (
    <SnackbarContext.Provider value={{ showSnackbar }}>
      {children}
      <Snackbar
        open={state.open}
        autoHideDuration={autoHideDuration}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {/*
          A5 — error/warning use role="alert" (assertive, interrupts the user immediately).
               success/info use role="status" (polite, waits for a pause before announcing).
        */}
        <Alert
          onClose={handleClose}
          severity={state.severity}
          variant="filled"
          role={state.severity === 'error' || state.severity === 'warning' ? 'alert' : 'status'}
          sx={{ width: '100%' }}
        >
          {state.message}
        </Alert>
      </Snackbar>
    </SnackbarContext.Provider>
  );
};
