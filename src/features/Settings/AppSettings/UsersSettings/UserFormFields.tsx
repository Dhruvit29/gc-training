import {
  Box,
  Divider,
  IconButton,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import { useState } from 'react';
import { GcUser } from '../../../../common/types/types';

interface UserFormFieldsProps {
  values: Partial<GcUser>;
  onChange: (patch: Partial<GcUser>) => void;
  mode: 'create' | 'edit';
  onRegenerateUUID?: () => void;
}

const UserFormFields = ({ values, onChange, mode, onRegenerateUUID }: UserFormFieldsProps) => {
  const [copied, setCopied] = useState(false);
  const isEdit = mode === 'edit';

  const handleCopyUUID = () => {
    if (!values.externalUserId) return;
    navigator.clipboard
      .writeText(values.externalUserId)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  };

  return (
    <>
      {/* ── Identity ── */}
      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
        Identity
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <TextField
          label="Display Name *"
          fullWidth
          value={values.displayName || ''}
          onChange={(e) => onChange({ displayName: e.target.value })}
        />
        <TextField
          label="Email *"
          type="email"
          fullWidth
          value={values.mail || ''}
          onChange={(e) => onChange({ mail: e.target.value })}
        />

        {/* External User Id spans full width with copy + re-generate actions */}
        <Box sx={{ gridColumn: '1 / -1', display: 'flex', gap: 0.5, alignItems: 'flex-start' }}>
          <TextField
            label="External User Id"
            fullWidth
            value={values.externalUserId || ''}
            disabled
            helperText={
              mode === 'create'
                ? 'Auto-generated UUID. Re-generate only if save fails with a conflict error.'
                : undefined
            }
            slotProps={{ input: { sx: { fontFamily: 'monospace', fontSize: '0.8rem' } } }}
          />
          <Tooltip title={copied ? 'Copied!' : 'Copy UUID'}>
            <IconButton
              size="small"
              sx={{ mt: 1, color: copied ? 'success.main' : undefined }}
              onClick={handleCopyUUID}
            >
              {copied ? (
                <CheckIcon fontSize="small" />
              ) : (
                <ContentCopyIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>
          {mode === 'create' && (
            <Tooltip title="Re-generate UUID">
              <IconButton
                size="small"
                sx={{ mt: 1 }}
                color="warning"
                onClick={onRegenerateUUID}
              >
                <AutorenewIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>

        <TextField
          label="BK Id"
          fullWidth
          value={values.bkId || ''}
          disabled={isEdit}
          onChange={isEdit ? undefined : (e) => onChange({ bkId: e.target.value })}
        />
        {isEdit && (
          <TextField
            label="User Id"
            fullWidth
            value={values.userId ?? ''}
            disabled
          />
        )}
      </Box>

      <Divider sx={{ my: 1 }} />

      {/* ── Profile ── */}
      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
        Profile
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <TextField
          label="First Name"
          fullWidth
          value={values.givenName || ''}
          onChange={(e) => onChange({ givenName: e.target.value })}
        />
        <TextField
          label="Last Name"
          fullWidth
          value={values.surname || ''}
          onChange={(e) => onChange({ surname: e.target.value })}
        />
        <TextField
          label="Department"
          fullWidth
          value={values.department || ''}
          onChange={(e) => onChange({ department: e.target.value })}
        />
        <TextField
          label="Job Title"
          fullWidth
          value={values.jobTitle || ''}
          onChange={(e) => onChange({ jobTitle: e.target.value })}
        />
        <TextField
          label="Company"
          fullWidth
          value={values.companyName || ''}
          onChange={(e) => onChange({ companyName: e.target.value })}
        />
        <TextField
          label="BAPS Id"
          fullWidth
          value={values.bapsId || ''}
          onChange={(e) => onChange({ bapsId: e.target.value })}
        />
        <TextField
          label="BAPS Mail"
          type="email"
          fullWidth
          value={values.bapsMail || ''}
          onChange={(e) => onChange({ bapsMail: e.target.value })}
        />
      </Box>

      <Divider sx={{ my: 1 }} />

      {/* ── Seva ── */}
      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
        Seva
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <TextField
          label="Primary Seva"
          fullWidth
          value={values.primarySeva || ''}
          onChange={(e) => onChange({ primarySeva: e.target.value })}
        />
        <TextField
          label="Secondary Seva"
          fullWidth
          value={values.secondarySeva || ''}
          onChange={(e) => onChange({ secondarySeva: e.target.value })}
        />
      </Box>
    </>
  );
};

export default UserFormFields;
