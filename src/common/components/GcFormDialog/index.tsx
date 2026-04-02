import React from 'react';
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

interface GcFormDialogProps {
  /** Controls visibility. */
  open: boolean;
  /** Called when the dialog is dismissed (cancel, close icon, backdrop, escape). */
  onClose: () => void;
  /** Dialog heading. */
  title: string;
  /** Called when the user clicks the submit button. */
  onSubmit: () => void;
  /** Form fields rendered inside DialogContent. */
  children: React.ReactNode;
  /** Shows a spinner on the submit button and prevents close. */
  loading?: boolean;
  /** Disables the submit button when false. Defaults to true. */
  canSubmit?: boolean;
  /** Label for the submit button. Defaults to "Save". */
  submitLabel?: string;
  /** Label for the cancel button. Defaults to "Cancel". */
  cancelLabel?: string;
  /** Max width of the dialog. Defaults to "sm". */
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

const GcFormDialog: React.FC<GcFormDialogProps> = ({
  open,
  onClose,
  title,
  onSubmit,
  children,
  loading = false,
  canSubmit = true,
  submitLabel = 'Save',
  cancelLabel = 'Cancel',
  maxWidth = 'sm',
}) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      fullScreen={fullScreen}
      maxWidth={maxWidth}
      fullWidth
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {title}
        <IconButton
          edge="end"
          onClick={onClose}
          disabled={loading}
          aria-label="close"
          size="small"
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>{children}</DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button
          variant="contained"
          onClick={onSubmit}
          disabled={!canSubmit || loading}
          startIcon={loading ? <CircularProgress size={18} /> : undefined}
        >
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default GcFormDialog;
