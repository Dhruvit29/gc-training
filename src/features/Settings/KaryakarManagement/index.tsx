import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Typography,
  useMediaQuery,
} from '@mui/material';
import {
  MaterialReactTable,
  MRT_ActionMenuItem,
  MRT_EditActionButtons,
  MRT_GlobalFilterTextField,
  MRT_Row,
  MRT_ShowHideColumnsButton,
  MRT_TableInstance,
  MRT_TableOptions,
  MRT_ToggleFiltersButton,
  MRT_ToggleFullScreenButton,
  useMaterialReactTable,
} from 'material-react-table';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import GridViewIcon from '@mui/icons-material/GridView';
import { useSelector } from 'react-redux';
import Title from '../../../common/components/Title';
import GcTooltip from '../../../common/components/Tooltip';
import { useGcTableDefaults } from '../../../common/components/GcTable';
import { getUserProfile } from '../../../redux/userSlice';
import { hasResourceAccess } from '../../../common/util/featureAccessUtil';
import { PRIVILEDGE_TYPE, RESOURCE_NAME } from '../../../common/constants';
import { Karyakar } from '../../../common/types/types';
import { useKaryakarData } from './hooks/useKaryakarData';
import { useKaryakarForm } from './hooks/useKaryakarForm';
import { useKaryakarColumns } from './hooks/useKaryakarColumns';
import DeleteConfirmDialog from './components/DeleteConfirmDialog';
import KaryakarCardView from './components/KaryakarCardView';
import KaryakarFormContent from './components/KaryakarFormContent';
import GcFab from '../../../common/components/GcFab';

const IT_ADMIN_ROLE = 'it-admin';

const KaryakarManagement = () => {
  const userProfile = useSelector(getUserProfile);
  const isMobile = useMediaQuery('(max-width:600px)');

  const isItAdmin = (userProfile?.roles ?? []).includes(IT_ADMIN_ROLE);

  const canAddKarykar = hasResourceAccess(userProfile.featureAccess, RESOURCE_NAME.KARYAKAR, PRIVILEDGE_TYPE.CREATE);
  const canEditKaryakar = hasResourceAccess(userProfile.featureAccess, RESOURCE_NAME.KARYAKAR, PRIVILEDGE_TYPE.UPDATE);
  const canDeleteKaryakar = hasResourceAccess(userProfile.featureAccess, RESOURCE_NAME.KARYAKAR, PRIVILEDGE_TYPE.DELETE);

  // ── Data ─────────────────────────────────────────────────────────────────
  const {
    karyakars,
    users,
    regions,
    clusters,
    availableRoles,
    isLoadingKaryakars,
    saveKaryakarMutation,
    deleteKaryakarMutation,
  } = useKaryakarData(isItAdmin);

  // ── Form state ────────────────────────────────────────────────────────────
  const {
    selectedRegion,
    selectedCenter,
    selectedCluster,
    selectedRoles,
    setSelectedRoles,
    selectedUser,
    selectedMail,
    centers,
    handleRegionChange,
    handleCenterChange,
    handleClusterChange,
    handleUserSelect,
    resetChanges,
    isCGC,
    populateForEdit,
    getRegionId,
    getCenterId,
    getClusterId,
  } = useKaryakarForm(regions, clusters);

  // ── Validation errors ─────────────────────────────────────────────────────
  const [validationErrors, setValidationErrors] = useState<Record<string, string | undefined>>({});

  // ── Columns ───────────────────────────────────────────────────────────────
  const columns = useKaryakarColumns({
    validationErrors,
    setValidationErrors,
    regions,
    availableRoles,
    clusters,
    karyakars,
  });

  // ── View state ────────────────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [cardSearch, setCardSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Karyakar | null>(null);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 8 });

  // ── Derived data ──────────────────────────────────────────────────────────
  const availableUsers = useMemo(() => {
    const karyakarIds = new Set(karyakars.map((k) => k.userId));
    return users.filter((u) => !karyakarIds.has(u.userId));
  }, [users, karyakars]);

  const filteredCards = useMemo(() => {
    const q = cardSearch.trim().toLowerCase();
    if (!q) return karyakars;
    return karyakars.filter(
      (k) =>
        k.displayName.toLowerCase().includes(q) ||
        (k.bkId?.toLowerCase() ?? '').includes(q) ||
        (k.centerName?.toLowerCase() ?? '').includes(q) ||
        (k.regionName?.toLowerCase() ?? '').includes(q) ||
        k.roleNames?.some((r) => r.toLowerCase().includes(q))
    );
  }, [karyakars, cardSearch]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSaveUser = (e: { values: Record<string, any> }) => {
    const userId = e.values.userId;
    const regionId = getRegionId();
    const centerId = getCenterId();

    if (userId && centerId && regionId) {
      const karyakar = karyakars.find((k) => k.userId === userId);
      if (karyakar) {
        saveKaryakarMutation.mutate({
          ...karyakar,
          centerId,
          centerName: selectedCenter,
          regionId,
          regionName: selectedRegion,
          roleNames: selectedRoles,
        });
      }
      table.setEditingRow(null);
    }
    resetChanges();
  };

  const handleCreateUser: MRT_TableOptions<Karyakar>['onCreatingRowSave'] = async ({ table }) => {
    const regionId = getRegionId();
    const centerId = getCenterId();
    const clusterId = getClusterId();

    if (selectedUser && centerId && regionId) {
      saveKaryakarMutation.mutate({
        userId: selectedUser.userId,
        displayName: selectedUser.displayName,
        mail: selectedUser.mail,
        bkId: selectedUser.bkId,
        centerId,
        centerName: selectedCenter,
        regionId,
        regionName: selectedRegion,
        roleNames: selectedRoles,
        clusterId,
      });
    }
    resetChanges();
    table.setCreatingRow(null);
  };

  const handleEditUser = (tableInstance: MRT_TableInstance<Karyakar>, row: MRT_Row<Karyakar>) => {
    tableInstance.setEditingRow(row);
    populateForEdit(row);
  };

  const handleDeleteUser = (karyakar: Karyakar) => setDeleteTarget(karyakar);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteKaryakarMutation.mutateAsync(deleteTarget.userId);
    setDeleteTarget(null);
  };

  const handleExportData = () => {
    const sourceData =
      viewMode === 'cards'
        ? filteredCards
        : table.getFilteredRowModel().rows.map((r) => r.original);

    const exportableColumns = columns.filter((col) => !!col.accessorKey);
    const headers = exportableColumns.map((col) => col.header).join(',');
    const dataRows = sourceData.map((row) =>
      exportableColumns
        .map((col) => {
          const val = (row as any)[col.accessorKey as string];
          let safeVal = val ?? '';
          if (typeof safeVal === 'string') {
            safeVal = safeVal.replace(/"/g, '""').replace(/\n/g, ' ');
            return `"${safeVal}"`;
          }
          return safeVal;
        })
        .join(',')
    );

    const csvContent = [headers, ...dataRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const now = new Date();
    const timestamp = now.toISOString().slice(0, 16).replace('T', ' ').replace(':', '-');
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Karyakar_List_${timestamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ── MRT table instance ────────────────────────────────────────────────────
  const defaults = useGcTableDefaults<Karyakar>();

  const table = useMaterialReactTable({
    ...defaults,
    columns,
    data: karyakars,
    createDisplayMode: 'modal',
    editDisplayMode: 'modal',
    enableEditing: false,
    enableExpanding: true,
    getRowCanExpand: () => true,
    initialState: {
      ...defaults.initialState,
      columnVisibility: {
        ...defaults.initialState?.columnVisibility,
        userId: false,
        cluster: false,
        primarySeva: false,
        secondarySeva: false,
        department: false,
      },
      density: 'comfortable',
    },
    onPaginationChange: setPagination,
    muiTableHeadRowProps: { ...defaults.muiTableHeadRowProps },
    muiTableBodyProps: {
      sx: {
        '& td:first-child': {
          ...(canEditKaryakar || canDeleteKaryakar
            ? { boxShadow: 'inset -10px 0px 10px -5px rgba(0,0,0,0.5)' }
            : {}),
        },
      },
    },
    muiTableContainerProps: {
      sx: { maxHeight: 'calc(100vh - 320px)', minHeight: 180 },
    },
    paginationDisplayMode: 'pages',
    getRowId: (row) => String(row.userId),
    enableRowActions: canEditKaryakar || canDeleteKaryakar,
    positionActionsColumn: 'last',
    displayColumnDefOptions: {
      'mrt-row-actions': { size: 60, grow: false },
      'mrt-row-expand': { size: 40, grow: false },
    },
    onCreatingRowCancel: resetChanges,
    onCreatingRowSave: handleCreateUser,
    onEditingRowCancel: resetChanges,
    onEditingRowSave: handleSaveUser,

    renderCreateRowDialogContent: ({ table, row }) => (
      <>
        <DialogTitle variant="h6">Add New Karyakar</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', pt: '0.5rem !important' }}>
          <KaryakarFormContent
            mode="create"
            selectedRegion={selectedRegion}
            selectedCenter={selectedCenter}
            selectedCluster={selectedCluster}
            selectedRoles={selectedRoles}
            setSelectedRoles={setSelectedRoles}
            selectedMail={selectedMail}
            availableUsers={availableUsers}
            availableRoles={availableRoles}
            regions={regions}
            centers={centers}
            clusters={clusters}
            handleRegionChange={handleRegionChange}
            handleCenterChange={handleCenterChange}
            handleClusterChange={handleClusterChange}
            handleUserSelect={handleUserSelect}
            isCGC={isCGC}
          />
        </DialogContent>
        <DialogActions>
          <MRT_EditActionButtons variant="text" table={table} row={row} />
        </DialogActions>
      </>
    ),

    renderEditRowDialogContent: ({ table, row }) => (
      <>
        <DialogTitle variant="h6">Update Karyakar</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', pt: '0.5rem !important' }}>
          <KaryakarFormContent
            mode="edit"
            editRow={row}
            selectedRegion={selectedRegion}
            selectedCenter={selectedCenter}
            selectedCluster={selectedCluster}
            selectedRoles={selectedRoles}
            setSelectedRoles={setSelectedRoles}
            availableRoles={availableRoles}
            regions={regions}
            centers={centers}
            clusters={clusters}
            handleRegionChange={handleRegionChange}
            handleCenterChange={handleCenterChange}
            handleClusterChange={handleClusterChange}
            isCGC={isCGC}
          />
        </DialogContent>
        <DialogActions>
          <MRT_EditActionButtons variant="text" table={table} row={row} />
        </DialogActions>
      </>
    ),

    renderRowActionMenuItems: ({ row, table, closeMenu }) => [
      ...(canEditKaryakar
        ? [
            <MRT_ActionMenuItem
              icon={<EditIcon />}
              key="edit"
              label="Edit"
              onClick={() => { closeMenu(); handleEditUser(table, row); }}
              table={table}
            />,
          ]
        : []),
      ...(canDeleteKaryakar
        ? [
            <MRT_ActionMenuItem
              icon={<DeleteIcon />}
              key="delete"
              label="Delete"
              onClick={() => { closeMenu(); handleDeleteUser(row.original); }}
              table={table}
              sx={{ color: 'error.main' }}
            />,
          ]
        : []),
    ],

    renderDetailPanel: ({ row }) => {
      const { classNames, primarySeva, secondarySeva, department, clusterId } = row.original;
      const clusterName = clusterId
        ? clusters.find((c) => c.clusterId === clusterId)?.clusterName
        : null;
      return (
        <Box sx={{ px: 3, py: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {classNames && classNames.length > 0 && (
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ mb: 0.5, display: 'block' }}>
                Classes
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {classNames.map((c) => (
                  <Chip key={c} variant="outlined" color="primary" label={c} size="small" />
                ))}
              </Box>
            </Box>
          )}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
            {clusterName && (
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>Cluster</Typography>
                <Typography variant="body2">{clusterName}</Typography>
              </Box>
            )}
            {primarySeva && (
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>Primary Seva</Typography>
                <Typography variant="body2">{primarySeva}</Typography>
              </Box>
            )}
            {secondarySeva && (
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>Secondary Seva</Typography>
                <Typography variant="body2">{secondarySeva}</Typography>
              </Box>
            )}
            {department && (
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>Wing</Typography>
                <Typography variant="body2">{department}</Typography>
              </Box>
            )}
          </Box>
        </Box>
      );
    },

    renderTopToolbar: ({ table }) => (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pl: 1,
          flexWrap: 'wrap',
          gap: 0.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {canAddKarykar && (
            <Button
              variant="contained"
              size={isMobile ? 'small' : 'medium'}
              onClick={() => table.setCreatingRow(true)}
            >
              + Add
            </Button>
          )}
          <GcTooltip title="Card View">
            <IconButton size="small" onClick={() => setViewMode('cards')}>
              <GridViewIcon />
            </IconButton>
          </GcTooltip>
        </Box>
        <Box sx={{ display: 'flex', gap: 0.5, p: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <MRT_GlobalFilterTextField table={table} />
          <MRT_ToggleFiltersButton table={table} />
          <MRT_ShowHideColumnsButton table={table} />
          <MRT_ToggleFullScreenButton table={table} />
          <GcTooltip title="Export">
            <IconButton onClick={handleExportData}>
              <FileDownloadIcon />
            </IconButton>
          </GcTooltip>
        </Box>
      </Box>
    ),

    renderBottomToolbarCustomActions: ({ table }) => (
      <>{table.getPrePaginationRowModel().rows.length} Rows</>
    ),

    state: { pagination, isLoading: isLoadingKaryakars },
  });

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      <Title titleHeader="Karyakar Management" />
      <Paper elevation={6} sx={{ width: '100%', p: '10px', m: '8px' }}>

        {/* Table view — MRT always mounted so its portaled modals work in both
            modes; hidden via CSS when card view is active */}
        <Box sx={{ display: viewMode === 'table' ? 'block' : 'none' }}>
          <MaterialReactTable table={table} />
        </Box>

        {/* Card view */}
        {viewMode === 'cards' && (
          <KaryakarCardView
            filteredCards={filteredCards}
            cardSearch={cardSearch}
            setCardSearch={setCardSearch}
            onSwitchToTable={() => setViewMode('table')}
            onAdd={() => table.setCreatingRow(true)}
            onExport={handleExportData}
            canAdd={canAddKarykar}
            canEdit={canEditKaryakar}
            canDelete={canDeleteKaryakar}
            clusters={clusters}
            onEdit={(k) => {
              const row = table.getRow(String(k.userId)) as MRT_Row<Karyakar> | undefined;
              if (row) handleEditUser(table, row);
            }}
            onDelete={handleDeleteUser}
          />
        )}

        <DeleteConfirmDialog
          open={!!deleteTarget}
          karyakar={deleteTarget}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      </Paper>

      {isMobile && canAddKarykar && viewMode === 'table' && (
        <GcFab tooltip="Add Karyakar" ariaLabel="Add Karyakar" onClick={() => table.setCreatingRow(true)} />
      )}
    </>
  );
};

export default KaryakarManagement;
