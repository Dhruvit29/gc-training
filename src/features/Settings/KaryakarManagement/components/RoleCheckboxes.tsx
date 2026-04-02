import { Box, Checkbox, Chip, FormControlLabel, FormLabel, Typography } from '@mui/material';
import { BkRole } from '../../../../common/types/types';

interface RoleCheckboxesProps {
  availableRoles: BkRole[];
  selectedRoles: string[];
  onChange: (roles: string[]) => void;
}

const RoleCheckboxes = ({ availableRoles, selectedRoles, onChange }: RoleCheckboxesProps) => {
  const toggle = (roleName: string) => {
    onChange(
      selectedRoles.includes(roleName)
        ? selectedRoles.filter((r) => r !== roleName)
        : [...selectedRoles, roleName]
    );
  };

  return (
    <Box>
      <FormLabel sx={{ fontSize: '0.75rem', mb: 0.5, display: 'block' }}>
        Roles
      </FormLabel>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 0.75 }}>
        {selectedRoles.length === 0 ? (
          <Typography variant="caption" color="text.secondary">
            None selected
          </Typography>
        ) : (
          <>
            {selectedRoles.slice(0, 3).map((r) => (
              <Chip
                key={r}
                label={r}
                size="small"
                color="warning"
                variant="outlined"
                onDelete={() => toggle(r)}
              />
            ))}
            {selectedRoles.length > 3 && (
              <Chip
                label={`+${selectedRoles.length - 3}`}
                size="small"
                variant="outlined"
              />
            )}
          </>
        )}
      </Box>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 0,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          px: 1,
          py: 0.5,
          maxHeight: 140,
          overflowY: 'auto',
        }}
      >
        {availableRoles.map((role) => (
          <FormControlLabel
            key={role.roleId}
            control={
              <Checkbox
                size="small"
                checked={selectedRoles.includes(role.roleName)}
                onChange={() => toggle(role.roleName)}
              />
            }
            label={<Typography variant="body2">{role.roleName}</Typography>}
            sx={{ width: '50%', m: 0 }}
          />
        ))}
      </Box>
    </Box>
  );
};

export default RoleCheckboxes;
