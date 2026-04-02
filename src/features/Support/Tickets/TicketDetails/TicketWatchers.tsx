import React, { useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  TextField,
  Typography,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { useWatchers, useAddWatcher, useRemoveWatcher } from '../hooks/useTickets';
import { useSearchUsers } from '../hooks/useTicketLookups';
import { useSnackbar } from '../../../../common/components/SnackbarProvider';
import useUserRole from '../../../../common/hooks/useUserRole';
import { GcUser } from '../../../../common/types/types';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface TicketWatchersProps {
  ticketId: number;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const TicketWatchers: React.FC<TicketWatchersProps> = ({ ticketId }) => {
  const { showSnackbar } = useSnackbar();
  const { userId, isAdmin } = useUserRole();
  const [userSearch, setUserSearch] = useState('');

  const { data: watchers = [], isLoading } = useWatchers(ticketId);
  const addWatcherMutation = useAddWatcher(ticketId);
  const removeWatcherMutation = useRemoveWatcher(ticketId);
  const { data: searchResults = [], isFetching: isSearching } = useSearchUsers(userSearch);

  const isWatching = watchers.some((w) => w.userId === userId);

  const handleToggleWatch = () => {
    if (isWatching) {
      if (userId === undefined) return;
      removeWatcherMutation.mutate(userId, {
        onError: () => showSnackbar('Failed to unwatch ticket. Please try again.', 'error'),
      });
    } else {
      addWatcherMutation.mutate(undefined, {
        onError: () => showSnackbar('Failed to watch ticket. Please try again.', 'error'),
      });
    }
  };

  const handleAddWatcher = (user: GcUser) => {
    addWatcherMutation.mutate(user.userId, {
      onError: () => showSnackbar('Failed to add watcher. Please try again.', 'error'),
    });
    setUserSearch('');
  };

  const handleRemoveWatcher = (watcherUserId: number) => {
    removeWatcherMutation.mutate(watcherUserId, {
      onError: () => showSnackbar('Failed to remove watcher. Please try again.', 'error'),
    });
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={3}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  // Users already watching — exclude from search autocomplete
  const watchingUserIds = new Set(watchers.map((w) => w.userId));
  const availableUsers = searchResults.filter((u) => !watchingUserIds.has(u.userId));

  return (
    <Box mt={2}>
      {/* Watch / Unwatch toggle for current user */}
      <Box display="flex" justifyContent="flex-end" mb={1.5}>
        <Button
          size="small"
          variant={isWatching ? 'outlined' : 'contained'}
          startIcon={isWatching ? <VisibilityOffIcon /> : <VisibilityIcon />}
          onClick={handleToggleWatch}
          disabled={addWatcherMutation.isPending || removeWatcherMutation.isPending}
        >
          {isWatching ? 'Unwatch' : 'Watch'}
        </Button>
      </Box>

      <Divider sx={{ mb: 1.5 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          Watchers ({watchers.length})
        </Typography>
      </Divider>

      {watchers.length === 0 ? (
        <Typography variant="body2" color="text.secondary" textAlign="center" py={1}>
          No watchers yet.
        </Typography>
      ) : (
        <Box display="flex" gap={0.5} flexWrap="wrap" mb={1.5}>
          {watchers.map((watcher) => (
            <Chip
              key={watcher.watchId}
              label={watcher.userName ?? `User #${watcher.userId}`}
              size="small"
              variant="outlined"
              onDelete={isAdmin ? () => handleRemoveWatcher(watcher.userId) : undefined}
              sx={{ fontSize: '0.8rem' }}
            />
          ))}
        </Box>
      )}

      {/* Admin: search and add watchers */}
      {isAdmin && (
        <Autocomplete
          options={availableUsers}
          getOptionLabel={(u) => u.displayName ?? u.mail ?? `User #${u.userId}`}
          value={null}
          inputValue={userSearch}
          onInputChange={(_, val) => setUserSearch(val)}
          onChange={(_, user) => {
            if (user) handleAddWatcher(user);
          }}
          loading={isSearching}
          noOptionsText={userSearch.length < 2 ? 'Type to search users…' : 'No users found'}
          renderInput={(params) => (
            <TextField
              {...params}
              size="small"
              label="Add watcher"
              placeholder="Search by name or email…"
              slotProps={{
                input: {
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {isSearching ? <CircularProgress size={16} /> : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                },
              }}
            />
          )}
        />
      )}
    </Box>
  );
};

export default TicketWatchers;
