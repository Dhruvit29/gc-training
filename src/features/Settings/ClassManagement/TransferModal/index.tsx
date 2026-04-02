import React, { useState, useMemo } from 'react';
import {
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Chip,
  Alert,
  MenuItem,
  IconButton,
  Autocomplete,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

import { Team, TeamStudent, Region } from '../../../../common/types/types';
import { GcDialog } from '../../../../common/util/dialogUtil';

interface StudentTransferModalProps {
  open: boolean;
  onClose: () => void;
  student: TeamStudent | null;
  currentTeam: Team | null;
  availableTeams: Team[];
  userRegions: Region[];
  onTransfer: (
    studentId: number,
    targetTeamId: number,
  ) => void;
}

export const LEVELS = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'];

const StudentTransferModal: React.FC<StudentTransferModalProps> = ({
  open,
  onClose,
  student,
  currentTeam,
  availableTeams,
  userRegions,
  onTransfer,
}) => {
  const [level, setLevel] = useState('');
  const [region, setRegion] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);

  const [showConfirmation, setShowConfirmation] = useState(false);
  const currentPrefix =
    currentTeam?.displayName?.split('.')?.[0]?.charAt(0) || '';

  const regions = useMemo(() => {
    const regionCodes = new Set<string>();

    availableTeams.forEach((t) => {
      const parts = t.displayName.split('.');
      if (parts.length >= 2) regionCodes.add(parts[1]);
    });
    return userRegions.filter((r) => regionCodes.has(r.code));
  }, [availableTeams, userRegions]);

  const filteredTeams = useMemo(() => {
    if (!level || !region) return [];

    return availableTeams.filter((team) => {
      const parts = team.displayName.split('.');
      if (parts.length < 4) return false;
      const teamPrefix = parts[0].charAt(0);
      if (teamPrefix !== currentPrefix) return false;
      const teamRegion = parts[1];
      const teamLevel = parts[3];
      return teamRegion === region && teamLevel === level;
    });
  }, [availableTeams, region, level, currentPrefix]);

  const handleTransferClick = () => {
    if (!selectedTeam) return;
    setShowConfirmation(true);
  };

  const handleConfirmTransfer = () => {
    if (!student || !selectedTeam) return;
    onTransfer(
      student.userId,
      selectedTeam.id,
    );
    handleClose();
  };

  const handleClose = () => {
    setLevel('');
    setRegion('');
    setSelectedTeam(null);
    setShowConfirmation(false);
    onClose();
  };

  if (!student) return null;

  return (
    <GcDialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ m: 0, p: 2 }}>Transfer Student</DialogTitle>

      <IconButton
        aria-label="close"
        onClick={handleClose}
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
        {!showConfirmation ? (
          <Box sx={{ mt: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Chip
                label={student.bkId}
                size="small"
                variant="outlined"
                color="primary"
                sx={{ mr: 2 }}
              />
              <Typography variant="subtitle1" fontWeight="medium">
                {student.displayName}
              </Typography>
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Current Class: <strong>{currentTeam?.displayName}</strong>
            </Typography>

            <TextField
              select
              fullWidth
              label="Select Level"
              value={level}
              onChange={(e) => {
                setLevel(e.target.value);
                setSelectedTeam(null);
              }}
              sx={{ mb: 2 }}
            >
              {LEVELS.map((lvl) => (
                <MenuItem key={lvl} value={lvl}>
                  {lvl}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              label="Select Region"
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);
                setSelectedTeam(null);
              }}
              disabled={!level}
              sx={{ mb: 2 }}
            >
              {regions.map((reg) => (
                <MenuItem key={reg.code} value={reg.code}>
                  {reg.regionName}
                </MenuItem>
              ))}
            </TextField>

            <Autocomplete
              options={filteredTeams}
              getOptionLabel={(option) => option.displayName}
              value={selectedTeam}
              onChange={(event, newValue) => setSelectedTeam(newValue)}
              disabled={!region || !level}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Target Class"
                  variant="outlined"
                />
              )}
              sx={{ mt: 2 }}
            />

            {filteredTeams.length === 0 && level && region && (
              <Alert severity="info" sx={{ mt: 2 }}>
                No classes found for this region & level.
              </Alert>
            )}
          </Box>
        ) : (
          <Box sx={{ mt: 1 }}>
            <Alert severity="warning" sx={{ mb: 2 }}>
              Are you sure you want to transfer this student?
            </Alert>

            <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="body2">
                <strong>Student:</strong> {student.displayName} ({student.bkId})
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                <strong>From:</strong> {currentTeam?.displayName}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                <strong>To:</strong> {selectedTeam?.displayName}
              </Typography>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        {!showConfirmation ? (
          <>
            <Button onClick={handleClose}>Cancel</Button>
            <Button
              onClick={handleTransferClick}
              variant="contained"
              disabled={!selectedTeam}
            >
              Transfer
            </Button>
          </>
        ) : (
          <>
            <Button onClick={() => setShowConfirmation(false)}>Back</Button>
            <Button
              onClick={handleConfirmTransfer}
              variant="contained"
              color="warning"
            >
              Confirm Transfer
            </Button>
          </>
        )}
      </DialogActions>
    </GcDialog>
  );
};

export default StudentTransferModal;
