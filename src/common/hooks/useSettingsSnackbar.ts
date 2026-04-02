import { useCallback, useState } from 'react';

interface SnackbarState {
  open: boolean;
  message: string;
  severity: 'success' | 'error';
}

interface UseSettingsSnackbarResult {
  snackbar: SnackbarState;
  showSuccess: (message?: string) => void;
  showError: (message?: string) => void;
  handleClose: () => void;
}

const useSettingsSnackbar = (): UseSettingsSnackbarResult => {
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: '',
    severity: 'success',
  });

  const showSuccess = useCallback((message = 'Setting updated.') => {
    setSnackbar({ open: true, message, severity: 'success' });
  }, []);

  const showError = useCallback((message = 'Failed to save. Please try again.') => {
    setSnackbar({ open: true, message, severity: 'error' });
  }, []);

  const handleClose = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  return { snackbar, showSuccess, showError, handleClose };
};

export default useSettingsSnackbar;
