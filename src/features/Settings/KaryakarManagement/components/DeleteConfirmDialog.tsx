import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import { Karyakar } from '../../../../common/types/types';

interface DeleteConfirmDialogProps {
  open: boolean;
  karyakar: Karyakar | null;
  onConfirm: () => void;
  onCancel: () => void;
}

const DeleteConfirmDialog = ({
  open,
  karyakar,
  onConfirm,
  onCancel,
}: DeleteConfirmDialogProps) => (
  <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
    <DialogTitle>Delete Karyakar</DialogTitle>
    <DialogContent>
      <DialogContentText>
        Remove <strong>{karyakar?.displayName}</strong> from the system? This
        cannot be undone.
      </DialogContentText>
    </DialogContent>
    <DialogActions>
      <Button onClick={onCancel}>Cancel</Button>
      <Button onClick={onConfirm} color="error" variant="contained">
        Delete
      </Button>
    </DialogActions>
  </Dialog>
);

export default DeleteConfirmDialog;
