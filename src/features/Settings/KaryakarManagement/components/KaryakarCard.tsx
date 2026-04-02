import { useState } from 'react';
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Cluster, Karyakar } from '../../../../common/types/types';
import { getClusterNameByClusterId } from '../util/userManagementUtils';
import { getInitials, stringToColor } from '../util/helpers';

interface KaryakarCardProps {
  karyakar: Karyakar;
  clusters: Cluster[];
  canEdit: boolean;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

const KaryakarCard = ({
  karyakar,
  clusters,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: KaryakarCardProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(anchorEl);

  const clusterName = karyakar.clusterId
    ? getClusterNameByClusterId(clusters, karyakar.clusterId)
    : null;

  return (
    <Card elevation={2} sx={{ display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flex: 1, pb: '8px !important' }}>
        {/* Header: avatar + name + action menu */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 1.25 }}>
          <Avatar
            sx={{
              bgcolor: stringToColor(karyakar.displayName),
              width: 42,
              height: 42,
              fontSize: '0.9rem',
              flexShrink: 0,
            }}
          >
            {getInitials(karyakar.displayName)}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle2" fontWeight={600} noWrap>
              {karyakar.displayName}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
              {karyakar.bkId}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
              {karyakar.bapsMail || karyakar.mail}
            </Typography>
          </Box>
          {(canEdit || canDelete) && (
            <IconButton
              size="small"
              sx={{ mt: -0.5, mr: -0.5, flexShrink: 0 }}
              onClick={(e) => setAnchorEl(e.currentTarget)}
              aria-label="more actions"
            >
              <MoreVertIcon fontSize="small" />
            </IconButton>
          )}
        </Box>

        {/* Location */}
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
          <strong>{karyakar.regionName}</strong>
          {karyakar.centerName && ` · ${karyakar.centerName}`}
          {clusterName && ` · ${clusterName}`}
        </Typography>

        {/* Seva + Wing */}
        {(karyakar.primarySeva || karyakar.secondarySeva || karyakar.department) && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 0.5 }}>
            {karyakar.primarySeva && (
              <Chip label={karyakar.primarySeva} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.65rem' }} />
            )}
            {karyakar.secondarySeva && (
              <Chip label={karyakar.secondarySeva} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.65rem' }} />
            )}
            {karyakar.department && (
              <Chip label={karyakar.department} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.65rem' }} />
            )}
          </Box>
        )}

        {/* Roles */}
        {karyakar.roleNames && karyakar.roleNames.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.75 }}>
            {karyakar.roleNames.map((role) => (
              <Chip key={role} label={role} size="small" color="warning" variant="outlined" />
            ))}
          </Box>
        )}

        {/* Classes */}
        {karyakar.classNames && karyakar.classNames.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
            {karyakar.classNames.map((cls) => (
              <Chip key={cls} label={cls} size="small" color="primary" variant="outlined" />
            ))}
          </Box>
        )}
      </CardContent>

      <Menu
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {canEdit && (
          <MenuItem onClick={() => { setAnchorEl(null); onEdit(); }}>
            <EditIcon fontSize="small" sx={{ mr: 1 }} />
            Edit
          </MenuItem>
        )}
        {canDelete && (
          <MenuItem
            onClick={() => { setAnchorEl(null); onDelete(); }}
            sx={{ color: 'error.main' }}
          >
            <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
            Delete
          </MenuItem>
        )}
      </Menu>
    </Card>
  );
};

export default KaryakarCard;
