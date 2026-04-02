import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  MenuItem,
  TextField,
  Autocomplete,
  CircularProgress,
  DialogTitle,
  IconButton,
  DialogContent,
  DialogActions,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import { Karyakar, Team, TeamStudent } from '../../../../common/types/types';
import { GcDialog } from '../../../../common/util/dialogUtil';
import { getKaryakars } from '../../../../api/karykar/karyakar';
import { getMembers } from '../util/classUtil';

interface AddUserModalProps {
  open: boolean;
  onClose: () => void;
  currentTeam: Team;
  onAddUser: (user: TeamStudent, memberRole: string) => void;
}

const AddUserModal: React.FC<AddUserModalProps> = ({
  open,
  onClose,
  currentTeam,
  onAddUser,
}) => {
  const [userType, setUserType] = useState<'student' | 'member' | ''>('');
  const [memberRole, setMemberRole] = useState<'teacher' | 'gc' | 'rgc' | ''>(
    ''
  );
  const [karyakars, setKaryakars] = useState<Karyakar[]>([]);
  const [options, setOptions] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleUserTypeChange = (
    event: React.ChangeEvent<{ value: unknown }>
  ) => {
    setUserType(event.target.value as 'student' | 'member');
    setMemberRole('');
    setSelectedUser(null);
    setOptions([]);
  };

  const handleMemberRoleChange = (
    event: React.ChangeEvent<{ value: unknown }>
  ) => {
    setMemberRole(event.target.value as 'teacher' | 'gc' | 'rgc');
    setSelectedUser(null);
    setOptions([]);
  };

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        await getKaryakars().then((data) => {
          setKaryakars(data);
          setLoading(true);
        });
      } catch (error) {
        console.error('Error fetching karyakars: ', error);
      }
      if (!userType) return;
      setLoading(true);
      try {
        let data: any[] = [];
        if (userType === 'student') {
          // Add API
          data = [
            { userId: 12345, bkId: 'b1', displayName: 'Yash Patel' },
            { userId: 12346, bkId: 'b2', displayName: 'Het Patel' },
            { userId: 12347, bkId: 'b3', displayName: 'Prit Patel' },
          ];
        } else if (userType === 'member' && memberRole === 'teacher') {
          data = getMembers(karyakars, 'gk', currentTeam?.displayName);
        } else if (userType === 'member' && memberRole === 'gc') {
          data = getMembers(karyakars, 'gc', currentTeam?.displayName);
        } else if (userType === 'member' && memberRole === 'rgc') {
          data = getMembers(karyakars, 'rgc', currentTeam?.displayName);
        }
        setOptions(data);
      } catch (error) {
        console.error('Error fetching options:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOptions();
  }, [userType, memberRole]);
  useEffect(() => {
    if (!open) {
      setUserType('');
      setMemberRole('');
      setSelectedUser(null);
      setOptions([]);
      setLoading(false);
    }
  }, [open]);
  const handleAdd = () => {
    if (selectedUser) {
      const userToAdd: TeamStudent = {
        ...selectedUser,
        teamId: currentTeam?.id || '',
        jobTitle: getJobTitleFromSelection(),
        role: userType === 'student' ? '' : 'owner',
      };
      onAddUser(userToAdd, memberRole);
      onClose();
    }
  };

  const getJobTitleFromSelection = () => {
    if (userType === 'student') {
      return currentTeam?.displayName?.includes('Balika')
        ? 'Student Balika'
        : 'Student Bal';
    }
    switch (memberRole) {
      case 'teacher':
        return 'Gujarati Teacher';
      case 'gc':
        return 'Gujarati Coordinator';
      case 'rgc':
        return 'RGC';
      default:
        return '';
    }
  };

  return (
    <GcDialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ m: 0, p: 2 }} id="customized-dialog-title">
        Add user
      </DialogTitle>
      <IconButton
        aria-label="close"
        onClick={onClose}
        sx={(theme) => ({
          position: 'absolute',
          right: 8,
          top: 8,
          color: theme.palette.grey[500],
        })}
      >
        <CloseIcon />
      </IconButton>

      <DialogContent dividers>
        <TextField
          select
          fullWidth
          label="Select User Type"
          value={userType}
          onChange={handleUserTypeChange}
          sx={{ mb: 2 }}
        >
          {/* <MenuItem value="student">Student</MenuItem> */}
          <MenuItem value="member">Karyakar</MenuItem>
        </TextField>

        {userType === 'member' && (
          <TextField
            select
            fullWidth
            label="Select Karyakar Role"
            value={memberRole}
            onChange={handleMemberRoleChange}
            sx={{ mb: 2 }}
          >
            <MenuItem value="teacher">Teacher</MenuItem>
            <MenuItem value="gc">GC</MenuItem>
            <MenuItem value="rgc">RGC</MenuItem>
          </TextField>
        )}

        {(userType === 'student' || (userType === 'member' && memberRole)) && (
          <Autocomplete
            options={options}
            value={selectedUser}
            autoHighlight
            getOptionLabel={(option) => {
              if (option && option.hasOwnProperty('displayName'))
                return option.displayName;
            }}
            isOptionEqualToValue={(option, value) =>
              option?.displayName === value?.displayName
            }
            loading={loading}
            onChange={(event, value) => setSelectedUser(value)}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Select User"
                fullWidth
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loading ? <CircularProgress size={20} /> : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
            renderOption={(props, option) => {
              const { key, ...optionProps } = props;
              return (
                <Box
                  key={key}
                  component="li"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    paddingY: 1,
                    paddingX: 2,
                    '& > svg': { mr: 2, flexShrink: 0 },
                  }}
                  {...optionProps}
                >
                  <PersonIcon />

                  <Box>
                    <Typography
                      variant="body1"
                      fontWeight={500}
                      fontSize="1rem"
                    >
                      {option.displayName +
                        (option.center ? ' (' + option.center + ')' : '')}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {option.bkId + (option.mail ? ' | ' + option.mail : '')}
                    </Typography>
                  </Box>
                </Box>
              );
            }}
          />
        )}
      </DialogContent>

      <DialogActions sx={{ pr: 3 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          disabled={!selectedUser}
          onClick={handleAdd}
        >
          Add
        </Button>
      </DialogActions>
    </GcDialog>
  );
};

export default AddUserModal;
