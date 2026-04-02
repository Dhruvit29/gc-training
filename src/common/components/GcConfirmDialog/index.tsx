import React from 'react';
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import type { AlertColor } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

interface GcConfirmDialogProps {
  /** Controls visibility. */
  open: boolean;
  /** Called when the dialog is dismissed (cancel, backdrop, escape). */
  onClose: () => void;
  /** Called when the user confirms the action. */
  onConfirm: () => void;
  /** Dialog heading. */
  title: string;
  /** Descriptive message shown in the body. */
  message: string;
  /** Semantic severity — adds an icon and tints the confirm button. */
  severity?: AlertColor;
  /** Shows a spinner on the confirm button and prevents close. */
  loading?: boolean;
  /** Label for the confirm button. Defaults to "Confirm". */
  confirmLabel?: string;
  /** Label for the cancel button. Defaults to "Cancel". */
  cancelLabel?: string;
}

const SEVERITY_ICON: Record<string, React.ReactNode> = {
  error:   <ErrorOutlineIcon color="error" sx={{ fontSize: 28, mr: 1 }} />,
  warning: <WarningAmberIcon color="warning" sx={{ fontSize: 28, mr: 1 }} />,
  info:    <InfoOutlinedIcon color="info" sx={{ fontSize: 28, mr: 1 }} />,
};

const SEVERITY_COLOR: Record<string, 'error' | 'warning' | 'info' | 'primary'> = {
  error:   'error',
  warning: 'warning',
  info:    'info',
  success: 'primary',
};

const GcConfirmDialog: React.FC<GcConfirmDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  message,
  severity,
  loading = false,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
}) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      fullScreen={fullScreen}
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center' }}>
        {severity && SEVERITY_ICON[severity]}
        {title}
      </DialogTitle>
      <DialogContent>
        <DialogContentText>{message}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button
          variant="outlined"
          color={severity ? SEVERITY_COLOR[severity] ?? 'primary' : 'primary'}
          onClick={onConfirm}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={18} /> : undefined}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default GcConfirmDialog;
