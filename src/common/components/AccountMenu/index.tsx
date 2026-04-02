import { useMsal } from '@azure/msal-react';
import {
  AccountCircle,
  Logout,
  PersonAdd,
  Settings,
} from '@mui/icons-material';
import {
  Avatar,
  Box,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';
import { logout } from '../../../redux/userSlice';
import { resetSettings } from '../../../redux/appSettingsSlice';
import { purgePersistedState } from '../../../redux/store';
import { useDispatch } from 'react-redux';
import ProfileModal from './ProfileModal/ProfileModal';

interface AccountMenuProps {
  userName?: string;
  mail?: string;
}

const AccountMenu: React.FC<AccountMenuProps> = ({ userName, mail }) => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const { instance } = useMsal();
  const dispatch = useDispatch();
  const [openModal, setOpenModal] = useState(false);

  const handleLogout = async () => {
    dispatch(logout());
    dispatch(resetSettings());
    await purgePersistedState();
    instance.logoutPopup({
      postLogoutRedirectUri: '/ga-admin',
      mainWindowRedirectUri: '/ga-admin',
    });
  };

  const handleOpenModal = () => setOpenModal(true);
  const handleCloseModal = () => setOpenModal(false);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', textAlign: 'center' }}>
        <Tooltip title="Account settings">
          <IconButton
            onClick={handleClick}
            size="small"
            sx={{ ml: 2 }}
            aria-controls={open ? 'account-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={open ? 'true' : undefined}
          >
            <Avatar sx={{ width: 32, height: 32 }}>
              {userName?.substring(0, 1)}
            </Avatar>
          </IconButton>
        </Tooltip>
      </Box>
      <Menu
        anchorEl={anchorEl}
        id="account-menu"
        open={open}
        onClose={handleClose}
        onClick={handleClose}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
            mt: 1.5,
            '& .MuiAvatar-root': {
              width: 32,
              height: 32,
              ml: -0.5,
              mr: 1,
            },
            '&::before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: 'background.paper',
              transform: 'translateY(-50%) rotate(45deg)',
              zIndex: 0,
            },
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem
          sx={{ height: 60, display: 'block', textAlign: 'center' }}
          onClick={handleOpenModal}
        >
          <Typography sx={{ fontSize: 15 }}>{userName}</Typography>
          <Typography sx={{ fontSize: 12 }}>{mail}</Typography>
        </MenuItem>
        <Divider />
        {/* <MenuItem onClick={handleClose}>
          <ListItemIcon>
            <Settings fontSize="small" />
          </ListItemIcon>
          Settings
        </MenuItem> */}
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          Sign Out
        </MenuItem>
      </Menu>
      {openModal && <ProfileModal onClose={handleCloseModal} />}
    </>
  );
};

export default AccountMenu;
