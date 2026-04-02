import React, { useMemo, useState } from 'react';
import {
  Box,
  Collapse,
  ListItem,
  ListItemButton,
  ListItemIcon,
  Typography,
  Chip,
  Card,
  CardContent,
  IconButton,
  TextField,
  InputAdornment,
} from '@mui/material';
import {
  ExpandMore,
  ExpandLess,
  SwapHoriz,
  PersonRemove,
  Search as SearchIcon,
} from '@mui/icons-material';
import { TeamStudent } from '../../../../common/types/types';
import GcTooltip from '../../../../common/components/Tooltip';
import { useSelector } from 'react-redux';
import { getUserProfile } from '../../../../redux/userSlice';
import { hasResourceAccess } from '../../../../common/util/featureAccessUtil';
import { PRIVILEDGE_TYPE, RESOURCE_NAME } from '../../../../common/constants';

interface ExpandableSectionProps {
  panel: string;
  label: string;
  icon: React.ReactNode;
  items: TeamStudent[];
  isOpen: boolean;
  onToggle: (panel: string) => void;
  showMail: boolean;
  onTransferStudent?: (student: TeamStudent) => void;
  onDeleteStudent?: (student: TeamStudent, role: string) => void;
}

const ExpandableSection: React.FC<ExpandableSectionProps> = ({
  panel,
  label,
  icon,
  items,
  isOpen,
  onToggle,
  showMail,
  onTransferStudent,
  onDeleteStudent,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;
    return items.filter(
      (person) =>
        person.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        person.bkId.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [searchTerm, items]);
  const userProfile = useSelector(getUserProfile) || {};
  const canTransferStudent = ['it-admin', 'rgc'].includes(
    userProfile?.role || '',
  );
  const canRemoveMember = hasResourceAccess(
    userProfile.featureAccess,
    RESOURCE_NAME.CLASSES,
    PRIVILEDGE_TYPE.DELETE,
  );

  const renderStudentCard = (person: TeamStudent) => (
    <Card
      key={person.userId}
      sx={{
        mb: 1,
        boxShadow: 'none',
        border: '1px solid #ddd',
        borderRadius: 2,
      }}
    >
      <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" flexWrap="wrap" flex={1}>
            <Chip
              label={person.bkId}
              size="small"
              variant="outlined"
              color="primary"
              sx={{ mr: 2, mt: { xs: 1, sm: 0 } }}
            />
            <Box>
              <Typography variant="subtitle1" fontWeight="medium">
                {person.displayName}
              </Typography>
              {showMail && (
                <Typography variant="body2" color="text.secondary">
                  {person.bapsMail}
                </Typography>
              )}
            </Box>
          </Box>

          {panel === 'student' && canTransferStudent && onTransferStudent && (
            <>
              <GcTooltip title="Transfer Student" arrow>
                <IconButton
                  size="small"
                  color="warning"
                  onClick={() => onTransferStudent(person)}
                  sx={{
                    //border: '1px solid',
                    borderColor: 'warning.main',
                    mr: 1,
                  }}
                >
                  <SwapHoriz />
                </IconButton>
              </GcTooltip>
            </>
          )}
          {onDeleteStudent && canRemoveMember && (
            <>
              <GcTooltip title="Remove Member" arrow>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => onDeleteStudent(person, panel)}
                  sx={{
                    //border: '1px solid',
                    borderColor: 'error.main',
                  }}
                >
                  <PersonRemove />
                </IconButton>
              </GcTooltip>
            </>
          )}
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box
      key={panel}
      sx={{
        borderRadius: 2,
        mb: 1,
        backgroundColor: isOpen ? 'rgba(38, 97, 156, 0.06)' : 'transparent',
        transition: 'background-color 0.3s ease',
      }}
    >
      <ListItem disablePadding>
        <ListItemButton onClick={() => onToggle(panel)}>
          <ListItemIcon sx={{ color: 'primary.main' }}>{icon}</ListItemIcon>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            width="100%"
          >
            <Typography
              variant="subtitle1"
              fontWeight={isOpen ? 700 : 400}
              color={isOpen ? 'primary.main' : 'text.primary'}
              sx={{ transition: 'color 0.3s ease' }}
            >
              {label} ({items.length})
            </Typography>
            {isOpen && (
              <Box onClick={(e) => e.stopPropagation()}>
                <TextField
                  size="small"
                  placeholder="Search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ width: { xs: 120, sm: 180 }, ml: 2 }}
                />
              </Box>
            )}
          </Box>

          {isOpen ? <ExpandLess /> : <ExpandMore />}
        </ListItemButton>
      </ListItem>
      <Collapse in={isOpen} timeout="auto" unmountOnExit>
        <Box sx={{ px: 2, pb: 1 }}>
          {filteredItems.length > 0 ? (
            filteredItems.map(renderStudentCard)
          ) : (
            <Typography color="text.secondary">
              No {label.toLowerCase()} found.
            </Typography>
          )}
        </Box>
      </Collapse>
    </Box>
  );
};

export default ExpandableSection;
