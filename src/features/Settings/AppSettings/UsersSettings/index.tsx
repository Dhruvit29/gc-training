import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  Paper,
  Tooltip,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import RefreshIcon from '@mui/icons-material/Refresh';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CloseIcon from '@mui/icons-material/Close';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SaveIcon from '@mui/icons-material/Save';
import { MRT_ColumnDef } from 'material-react-table';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GcUser, PagedUsersResponse } from '../../../../common/types/types';
import { createUser, deleteUser, getUsersPaged, updateUser } from '../../../../api/settings/usersSettingsApi';
import { formatAbsoluteDateTime, formatRelativeTime } from '../../../../common/util/daysUtils';
import { useSnackbar } from '../../../../common/components/SnackbarProvider';
import { GcDialog } from '../../../../common/util/dialogUtil';
import UserFormFields from './UserFormFields';
import { GcTable } from '../../../../common/components/GcTable';
import GcEmptyState from '../../../../common/components/GcEmptyState';

const DEBOUNCE_MS = 300;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateUserFields(displayName: string, mail: string, bapsMail: string): string | null {
  if (!displayName) return 'Display Name is required.';
  if (!mail) return 'Email is required.';
  if (!EMAIL_REGEX.test(mail.toLowerCase())) return 'Please enter a valid email address.';
  if (bapsMail && !EMAIL_REGEX.test(bapsMail.toLowerCase())) return 'Please enter a valid BAPS email address.';
  return null;
}

const UsersSettings = () => {
  const { showSnackbar } = useSnackbar();

  // ── Table state ──────────────────────────────────────────────────────────
  const [users, setUsers] = useState<GcUser[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 25 });
  const [globalFilter, setGlobalFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // ── Add User state ───────────────────────────────────────────────────────
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newUser, setNewUser] = useState<Partial<GcUser>>({});
  const [isSavingNew, setIsSavingNew] = useState(false);

  // ── Edit User state ──────────────────────────────────────────────────────
  const [editingUser, setEditingUser] = useState<GcUser | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // ── Delete User state ────────────────────────────────────────────────────
  const [pendingDeleteUser, setPendingDeleteUser] = useState<GcUser | null>(null);
  const [hardDelete, setHardDelete] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null);

  // ── Search debounce ──────────────────────────────────────────────────────
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const prevSearchRef = useRef('');

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedSearch(globalFilter), DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [globalFilter]);

  // ── Data loading ─────────────────────────────────────────────────────────
  // showSnackbar is stable (memoized in SnackbarProvider), so loadUsers is stable too.
  const loadUsers = useCallback(
    async (page: number, pageSize: number, search: string, signal?: AbortSignal) => {
      setIsLoading(true);
      try {
        const data: PagedUsersResponse = await getUsersPaged(page, pageSize, search, signal);
        setUsers(data.content);
        setTotalRows(data.totalElements);
      } catch (err: unknown) {
        // Silently ignore requests cancelled by AbortController
        if (err instanceof Error && (err.name === 'CanceledError' || err.name === 'AbortError')) return;
        const message = err instanceof Error ? err.message : 'Failed to load users';
        showSnackbar(message, 'error');
      } finally {
        // Don't clear loading spinner if this request was aborted — the next one is already in flight
        if (!signal?.aborted) setIsLoading(false);
      }
    },
    [showSnackbar]
  );

  // Single effect: handles pagination changes and search-triggered resets.
  // AbortController cancels any in-flight request when deps change.
  useEffect(() => {
    const controller = new AbortController();

    const searchChanged = prevSearchRef.current !== debouncedSearch;
    prevSearchRef.current = debouncedSearch;

    if (searchChanged && pagination.pageIndex !== 0) {
      // Reset to page 0; this re-fires the effect with pageIndex=0 and loads then
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
      return () => controller.abort();
    }

    loadUsers(pagination.pageIndex, pagination.pageSize, debouncedSearch, controller.signal);
    return () => controller.abort();
  }, [pagination.pageIndex, pagination.pageSize, debouncedSearch, loadUsers]);

  // ── Add User handlers ────────────────────────────────────────────────────
  const handleAddOpen = () => {
    setNewUser({ externalUserId: crypto.randomUUID(), isDeleted: 'N' });
    setIsAddOpen(true);
  };

  const handleAddClose = () => {
    setNewUser({});
    setIsAddOpen(false);
  };

  const handleRegenerateUUID = () => {
    setNewUser((prev) => ({ ...prev, externalUserId: crypto.randomUUID() }));
  };

  const handleAddSave = async () => {
    const trimmedName = newUser.displayName?.trim() || '';
    const trimmedMail = newUser.mail?.trim() || '';
    const trimmedBapsMail = newUser.bapsMail?.trim() || '';

    const error = validateUserFields(trimmedName, trimmedMail, trimmedBapsMail);
    if (error) { showSnackbar(error, 'error'); return; }

    const payload: Omit<GcUser, 'userId'> = {
      externalUserId: newUser.externalUserId!,
      displayName: trimmedName,
      givenName: newUser.givenName?.trim() || '',
      surname: newUser.surname?.trim() || '',
      jobTitle: newUser.jobTitle?.trim() || '',
      mail: trimmedMail,
      upn: newUser.upn?.trim() || '',
      bkId: newUser.bkId?.trim() || '',
      city: newUser.city?.trim() || '',
      companyName: newUser.companyName?.trim() || '',
      department: newUser.department?.trim() || '',
      state: newUser.state?.trim() || '',
      isDeleted: 'N',
      bapsId: newUser.bapsId?.trim() || undefined,
      bapsMail: trimmedBapsMail || undefined,
      primarySeva: newUser.primarySeva?.trim() || undefined,
      secondarySeva: newUser.secondarySeva?.trim() || undefined,
    };

    setIsSavingNew(true);
    try {
      await createUser(payload);
      handleAddClose();
      showSnackbar('User created.', 'success');
      loadUsers(pagination.pageIndex, pagination.pageSize, debouncedSearch);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create user';
      showSnackbar(message, 'error');
    } finally {
      setIsSavingNew(false);
    }
  };

  // ── Edit User handlers ───────────────────────────────────────────────────
  const handleEditOpen = (user: GcUser) => {
    setEditingUser({ ...user });
    setIsEditOpen(true);
  };

  const handleEditClose = () => {
    setEditingUser(null);
    setIsEditOpen(false);
  };

  const handleEditSave = async () => {
    if (!editingUser) return;

    const trimmedName = editingUser.displayName?.trim() || '';
    const trimmedMail = editingUser.mail?.trim() || '';
    const trimmedBapsMail = editingUser.bapsMail?.trim() || '';

    const error = validateUserFields(trimmedName, trimmedMail, trimmedBapsMail);
    if (error) { showSnackbar(error, 'error'); return; }

    const updated: GcUser = {
      ...editingUser,
      displayName: trimmedName,
      mail: trimmedMail,
      bapsMail: trimmedBapsMail || undefined,
    };

    setIsSavingEdit(true);
    try {
      await updateUser(updated);
      setUsers((prev) => prev.map((u) => (u.userId === updated.userId ? updated : u)));
      handleEditClose();
      showSnackbar('User updated.', 'success');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update user';
      showSnackbar(message, 'error');
    } finally {
      setIsSavingEdit(false);
    }
  };

  // ── Delete User handlers ─────────────────────────────────────────────────
  const handleDeleteConfirm = async () => {
    if (!pendingDeleteUser) return;
    const { userId } = pendingDeleteUser;
    setDeletingUserId(userId);
    setPendingDeleteUser(null);
    try {
      await deleteUser(userId, hardDelete);
      setUsers((prev) => prev.filter((u) => u.userId !== userId));
      setTotalRows((prev) => prev - 1);
      showSnackbar(hardDelete ? 'User permanently deleted.' : 'User deleted.', 'success');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete user';
      showSnackbar(message, 'error');
    } finally {
      setDeletingUserId(null);
      setHardDelete(false);
    }
  };

  // ── Table columns ─────────────────────────────────────────────────────────
  const columns = useMemo<MRT_ColumnDef<GcUser>[]>(
    () => [
      { accessorKey: 'userId', header: 'User Id', maxSize: 20 },
      { accessorKey: 'externalUserId', header: 'External User Id' },
      {
        accessorKey: 'displayName',
        header: 'Display Name',
        Cell: ({ row }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <span
              style={
                row.original.isDeleted === 'Y'
                  ? { textDecoration: 'line-through', opacity: 0.55 }
                  : undefined
              }
            >
              {row.original.displayName}
            </span>
            {row.original.isDeleted === 'Y' && (
              <Chip
                label="Deleted"
                size="small"
                color="error"
                variant="outlined"
                sx={{ height: 16, fontSize: '0.65rem', '& .MuiChip-label': { px: 0.75 } }}
              />
            )}
          </Box>
        ),
      },
      { accessorKey: 'givenName', header: 'First Name' },
      { accessorKey: 'surname', header: 'Last Name' },
      { accessorKey: 'jobTitle', header: 'Job Title' },
      { accessorKey: 'mail', header: 'Email' },
      { accessorKey: 'upn', header: 'UPN' },
      { accessorKey: 'bkId', header: 'BK Id', maxSize: 20 },
      { accessorKey: 'city', header: 'City' },
      { accessorKey: 'companyName', header: 'Company' },
      { accessorKey: 'department', header: 'Department' },
      { accessorKey: 'state', header: 'State' },
      { accessorKey: 'isDeleted', header: 'Deleted' },
      { accessorKey: 'misId', header: 'MIS Id' },
      { accessorKey: 'bapsId', header: 'BAPS Id' },
      { accessorKey: 'bapsMail', header: 'BAPS Mail' },
      { accessorKey: 'primarySeva', header: 'Primary Seva' },
      { accessorKey: 'secondarySeva', header: 'Secondary Seva' },
      {
        accessorKey: 'loggedInAt',
        header: 'Last Login',
        enableEditing: false,
        Cell: ({ cell }) => {
          const val = cell.getValue<string | null>();
          if (!val) return <span>—</span>;
          return (
            <Tooltip title={formatAbsoluteDateTime(val)} arrow placement="top">
              <span>{formatRelativeTime(val)}</span>
            </Tooltip>
          );
        },
      },
    ],
    []
  );

  const handleExportData = () => {
    const exportableColumns = columns.filter((col) => !!col.accessorKey);
    const headers = exportableColumns.map((col) => col.header).join(',');
    const dataRows = users.map((row) =>
      exportableColumns
        .map((col) => {
          const key = col.accessorKey as keyof GcUser;
          const val = row[key];
          let safeVal = val ?? '';
          if (typeof safeVal === 'string') {
            safeVal = safeVal.replace(/"/g, '""').replace(/\n/g, ' ');
            return `"${safeVal}"`;
          }
          return safeVal;
        })
        .join(',')
    );
    const csv = [headers, ...dataRows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    const timestamp = new Date().toISOString().slice(0, 16).replace('T', '_').replace(':', '-');
    link.download = `Users_${timestamp}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const usersDetailPanel = ({ row }: { row: any }) => {
    const user = row.original;
    return (
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' },
          gap: 2,
          p: 2,
          bgcolor: 'background.default',
        }}
      >
        {user.isDeleted === 'Y' && (
          <Box sx={{ gridColumn: '1 / -1' }}>
            <Chip label="Soft Deleted" color="error" size="small" />
          </Box>
        )}
        <Box><Typography variant="subtitle2">Job Title</Typography><Typography variant="body2">{user.jobTitle || '-'}</Typography></Box>
        <Box><Typography variant="subtitle2">Email</Typography><Typography variant="body2">{user.mail || '-'}</Typography></Box>
        <Box><Typography variant="subtitle2">City</Typography><Typography variant="body2">{user.city || '-'}</Typography></Box>
        <Box><Typography variant="subtitle2">State</Typography><Typography variant="body2">{user.state || '-'}</Typography></Box>
        <Box><Typography variant="subtitle2">MIS Id</Typography><Typography variant="body2">{user.misId ?? '-'}</Typography></Box>
        <Box><Typography variant="subtitle2">BAPS Id</Typography><Typography variant="body2">{user.bapsId || '-'}</Typography></Box>
        <Box><Typography variant="subtitle2">Primary Seva</Typography><Typography variant="body2">{user.primarySeva || '-'}</Typography></Box>
        <Box><Typography variant="subtitle2">Secondary Seva</Typography><Typography variant="body2">{user.secondarySeva || '-'}</Typography></Box>
      </Box>
    );
  };

  return (
    <>
      <Paper sx={{ mt: 2, display: 'flex', flexDirection: 'column', height: '100%' }} elevation={0}>
        <GcTable
          columns={columns}
          data={users}
          loading={isLoading}
          renderDetailPanel={usersDetailPanel}
          onPaginationChange={setPagination}
          toolbarActions={() => (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title="Add User">
                <IconButton size="small" color="primary" onClick={handleAddOpen}>
                  <PersonAddIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Refresh">
                <IconButton
                  size="small"
                  onClick={() => loadUsers(pagination.pageIndex, pagination.pageSize, debouncedSearch)}
                >
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Export current page as CSV">
                <IconButton size="small" onClick={handleExportData}>
                  <FileDownloadIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          )}
          tableOptions={{
            enableColumnFilters: true,
            enableColumnOrdering: true,
            enableRowActions: true,
            enableFullScreenToggle: true,
            manualPagination: true,
            manualFiltering: true,
            rowCount: totalRows,
            getRowCanExpand: () => true,
            onGlobalFilterChange: setGlobalFilter,
            renderEmptyRowsFallback: () => (
              <GcEmptyState
                title="No users found"
                message={globalFilter ? `No users match "${globalFilter}".` : undefined}
              />
            ),
            renderRowActions: ({ row }) => {
              const isActing = deletingUserId === row.original.userId;
              return (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Tooltip title="Edit User">
                    <span>
                      <IconButton size="small" disabled={isActing} onClick={() => handleEditOpen(row.original)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                  <Tooltip title="Delete User">
                    <span>
                      <IconButton
                        size="small"
                        disabled={isActing}
                        onClick={() => { setHardDelete(false); setPendingDeleteUser(row.original); }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                </Box>
              );
            },
            initialState: {
              columnVisibility: {
                externalUserId: false,
                upn: false,
                givenName: false,
                surname: false,
                companyName: false,
                isDeleted: false,
                jobTitle: false,
                mail: false,
                city: false,
                state: false,
                misId: false,
                bapsId: false,
                primarySeva: false,
                secondarySeva: false,
              },
            },
            state: { globalFilter, pagination },
            muiTableContainerProps: { sx: { maxHeight: '100%', flex: 1 } },
          }}
        />
      </Paper>

      {/* ── Add User dialog ─────────────────────────────────────────────── */}
      <GcDialog
        open={isAddOpen}
        onClose={handleAddClose}
        maxWidth="sm"
        fullWidth
        slotProps={{ paper: { sx: { maxHeight: '80vh', display: 'flex', flexDirection: 'column' } } }}
      >
        <DialogTitle>
          Add User
          <IconButton
            aria-label="close"
            onClick={handleAddClose}
            disabled={isSavingNew}
            sx={(theme) => ({ position: 'absolute', right: 8, top: 8, color: theme.palette.grey[500] })}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'flex-end' }}>
            * Required fields
          </Typography>
          <UserFormFields
            values={newUser}
            onChange={(patch) => setNewUser((p) => ({ ...p, ...patch }))}
            mode="create"
            onRegenerateUUID={handleRegenerateUUID}
          />
        </DialogContent>
        <DialogActions sx={{ pr: 3 }}>
          <Button onClick={handleAddClose} disabled={isSavingNew}>
            Cancel
          </Button>
          <Button variant="contained" startIcon={<PersonAddIcon />} onClick={handleAddSave} disabled={isSavingNew}>
            {isSavingNew ? 'Creating…' : 'Create User'}
          </Button>
        </DialogActions>
      </GcDialog>

      {/* ── Edit User dialog ────────────────────────────────────────────── */}
      <GcDialog
        open={isEditOpen}
        onClose={handleEditClose}
        maxWidth="sm"
        fullWidth
        slotProps={{ paper: { sx: { maxHeight: '80vh', display: 'flex', flexDirection: 'column' } } }}
      >
        <DialogTitle>
          Edit User
          <IconButton
            aria-label="close"
            onClick={handleEditClose}
            disabled={isSavingEdit}
            sx={(theme) => ({ position: 'absolute', right: 8, top: 8, color: theme.palette.grey[500] })}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'flex-end' }}>
            * Required fields
          </Typography>
          <UserFormFields
            values={editingUser ?? {}}
            onChange={(patch) => setEditingUser((p) => (p ? { ...p, ...patch } : p))}
            mode="edit"
          />
        </DialogContent>
        <DialogActions sx={{ pr: 3 }}>
          <Button onClick={handleEditClose} disabled={isSavingEdit}>
            Cancel
          </Button>
          <Button variant="contained" startIcon={<SaveIcon />} onClick={handleEditSave} disabled={isSavingEdit}>
            {isSavingEdit ? 'Saving…' : 'Save'}
          </Button>
        </DialogActions>
      </GcDialog>

      {/* ── Delete confirmation dialog ──────────────────────────────────── */}
      <GcDialog
        open={pendingDeleteUser !== null}
        onClose={() => setPendingDeleteUser(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Delete User</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete <strong>{pendingDeleteUser?.displayName}</strong>?
          </DialogContentText>
          {!hardDelete && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
              The user will be soft-deleted and will no longer appear in the system, but the
              record will be retained in the database.
            </Typography>
          )}
          {hardDelete && (
            <Alert severity="error" sx={{ mt: 1.5 }}>
              This will <strong>permanently remove</strong> the record from the database.
              This action cannot be undone.
            </Alert>
          )}
          <FormControlLabel
            sx={{ mt: 2, display: 'block' }}
            control={
              <Checkbox
                checked={hardDelete}
                onChange={(e) => setHardDelete(e.target.checked)}
                color="error"
                size="small"
              />
            }
            label={
              <Typography
                variant="body2"
                color={hardDelete ? 'error' : 'text.secondary'}
                component="span"
              >
                Permanently delete (hard delete)
              </Typography>
            }
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setPendingDeleteUser(null); setHardDelete(false); }}>
            Cancel
          </Button>
          <Button variant="outlined" color="error" onClick={handleDeleteConfirm}>
            {hardDelete ? 'Delete Permanently' : 'Delete'}
          </Button>
        </DialogActions>
      </GcDialog>

    </>
  );
};

export default UsersSettings;
