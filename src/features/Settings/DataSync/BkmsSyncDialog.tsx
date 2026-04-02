import { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  OutlinedInput,
  TextField,
  useMediaQuery,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import theme from '../../../app/theme';

export interface BkmsSyncDialogProps {
  open: boolean;
  title: string;
  loading: boolean;
  onClose: () => void;
  onSync: (bkmsId: string, email: string, password: string) => void;
}

const BkmsSyncDialog = ({ open, title, loading, onClose, onSync }: BkmsSyncDialogProps) => {
  const [bkmsId, setBkmsId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const canSync = bkmsId.trim() !== '' && email.trim() !== '' && password !== '';

  const handleClose = () => {
    if (loading) return;
    setBkmsId('');
    setEmail('');
    setPassword('');
    setShowPassword(false);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth fullScreen={fullScreen}>
      <DialogTitle>{title}</DialogTitle>

      <DialogContent>
        <Box display="flex" flexDirection="column" gap={2} pt={0.5}>
          <TextField
            label="BKMS ID"
            value={bkmsId}
            fullWidth
            size="small"
            variant="outlined"
            disabled={loading}
            onChange={(e) => setBkmsId(e.target.value)}
          />
          <TextField
            label="Email"
            value={email}
            fullWidth
            size="small"
            variant="outlined"
            type="email"
            disabled={loading}
            onChange={(e) => setEmail(e.target.value)}
          />
          <FormControl fullWidth size="small" variant="outlined">
            <InputLabel htmlFor={`${title}-password`}>Password</InputLabel>
            <OutlinedInput
              id={`${title}-password`}
              type={showPassword ? 'text' : 'password'}
              value={password}
              disabled={loading}
              onChange={(e) => setPassword(e.target.value)}
              endAdornment={
                <InputAdornment position="end">
                  <IconButton
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((s) => !s)}
                    edge="end"
                    disabled={loading}
                  >
                    {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                  </IconButton>
                </InputAdornment>
              }
              label="Password"
            />
          </FormControl>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="primary"
          disabled={!canSync || loading}
          onClick={() => onSync(bkmsId, email, password)}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
        >
          {loading ? 'Syncing…' : 'Sync'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BkmsSyncDialog;
