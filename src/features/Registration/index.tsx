import { useState, useMemo } from 'react';

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Box,
  IconButton,
  MenuItem,
  TextField,
  Checkbox,
} from '@mui/material';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import SaveIcon from '@mui/icons-material/Save';
import Title from '../../common/components/Title';
import GcPageContainer from '../../common/components/GcPageContainer';
import { GcStatusBadge } from '../../common/components/Badges';
import { MRT_ColumnDef } from 'material-react-table';
import { RegistrationDetails } from '../../common/types/types';
import GcTooltip from '../../common/components/Tooltip';
import { GcTable, exportToCsv } from '../../common/components/GcTable';
import GcFilterBar from '../../common/components/GcFilterBar';
import { useGcFilters } from '../../common/components/GcFilterBar/useGcFilters';
import { useRegistrations } from './hooks/useRegistrations';

const RegistrationPage = () => {
  const { data: rows = [], isLoading: loading } = useRegistrations();
  const [isOpen, setIsOpen] = useState(false);
  const [editRow, setEditRow] = useState<RegistrationDetails | null>(null);

  const nextLevelOptions = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'Graduate'];

  // Derive unique filter options from loaded data
  const uniqueStatuses = useMemo(
    () => Array.from(new Set(rows.map((r) => r.status).filter(Boolean))).sort(),
    [rows],
  );
  const uniqueRegTypes = useMemo(
    () => Array.from(new Set(rows.map((r) => r.registrationType).filter(Boolean))).sort(),
    [rows],
  );
  const uniqueLevels = useMemo(
    () => Array.from(new Set(rows.map((r) => r.currentLevel).filter(Boolean))).sort(),
    [rows],
  );

  const filterDefs = useMemo(
    () => [
      { id: 'status', label: 'Status', type: 'multi-select' as const, options: uniqueStatuses },
      { id: 'registrationType', label: 'Type', type: 'multi-select' as const, options: uniqueRegTypes },
      { id: 'currentLevel', label: 'Level', type: 'multi-select' as const, options: uniqueLevels },
    ],
    [uniqueStatuses, uniqueRegTypes, uniqueLevels],
  );

  const { filterValues, setFilterValue, clearAllFilters, activeFilterCount, filterChips } =
    useGcFilters(filterDefs);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      for (const def of filterDefs) {
        const selected = filterValues[def.id] ?? [];
        if (selected.length > 0 && !selected.includes((row as Record<string, any>)[def.id])) return false;
      }
      return true;
    });
  }, [rows, filterValues, filterDefs]);

  const filteredNextLevelOptions = editRow?.currentLevel
    ? nextLevelOptions.slice(
        nextLevelOptions.indexOf(editRow.currentLevel),
        nextLevelOptions.length
      )
    : nextLevelOptions;

  const columns = useMemo<MRT_ColumnDef<RegistrationDetails>[]>(
    () => [
      // {
      //   id: 'actions',
      //   header: '',
      //   size: 50,
      //   enableColumnActions: false,
      //   enableSorting: false,
      //   enableResizing: false,
      //   Cell: ({ row }) => (
      //     <GcTooltip title="Update">
      //       <IconButton onClick={() => handleEditRowClick(row)}>
      //         <EditIcon />
      //       </IconButton>
      //     </GcTooltip>
      //   ),
      // },
      {
        id: 'bkId',
        accessorKey: 'bkId',
        header: 'BK ID',
        size: 40,
        enableEditing: false,
        filterFn: 'startsWith',
      },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 50,
        enableEditing: false,
        filterFn: 'startsWith',
        // filterVariant: 'multi-select',
        // filterSelectOptions: statusOptions,
        Cell: ({ cell }) => <GcStatusBadge status={cell.getValue<string>()} />,
      },
      {
        id: 'fullName',
        header: 'Name',
        size: 200,
        enableEditing: false,
        filterFn: 'startsWith',
        accessorFn: (row) =>
          [row.firstName, row.middleName, row.lastName]
            .filter(Boolean)
            .join(' '),
      },
      {
        accessorKey: 'centerName',
        header: 'Center',
        size: 50,
        enableEditing: false,
        filterVariant: 'autocomplete',
      },
      {
        accessorKey: 'clusterName',
        header: 'Cluster',
        size: 50,
        enableEditing: false,
        filterVariant: 'autocomplete',
      },
      {
        accessorKey: 'regionName',
        header: 'Region',
        size: 50,
        enableEditing: false,
        filterVariant: 'multi-select',
      },
      {
        accessorKey: 'currentLevel',
        header: 'Current Level',
        size: 20,
        enableEditing: false,
        filterVariant: 'multi-select',
      },
      {
        accessorKey: 'nextLevel',
        header: 'Next Level',
        size: 50,
        enableEditing: true,
        filterVariant: 'multi-select',
      },
      {
        accessorKey: 'paymentDate',
        header: 'Payment Date',
        size: 70,
        enableEditing: false,
        Cell: ({ cell }) =>
          cell.getValue()
            ? new Date(cell.getValue() as string).toLocaleDateString()
            : '',
      },
      // {
      //   id: 'batch',
      //   header: 'Batch',
      //   size: 50,
      //   enableEditing: false,
      //   Cell: ({ row }) => {
      //     const paymentDateValue = row.original.paymentDate;
      //     if (!paymentDateValue) return '';
      //     const paymentDate = new Date(paymentDateValue);
      //     const batches = [
      //       { label: 'Batch 1', start: '2025-05-05', end: '2025-07-20' },
      //       { label: 'Batch 2', start: '2025-07-21', end: '2025-08-23' },
      //       { label: 'Late Batch', start: '2025-08-24', end: '2025-09-30' },
      //     ];
      //     const batch = batches.find(
      //       ({ start, end }) =>
      //         paymentDate >= new Date(start) && paymentDate <= new Date(end)
      //     );
      //     return batch?.label || '';
      //   },
      // },
      {
        accessorKey: 'bkGroup',
        header: 'Group',
        size: 50,
        enableEditing: false,
        filterFn: 'equals',
        filterVariant: 'multi-select',
      },
      {
        accessorKey: 'bkWing',
        header: 'Wing',
        size: 50,
        enableEditing: false,
        filterFn: 'equals',
      },
      {
        accessorKey: 'registrationType',
        header: 'Registration Type',
        size: 100,
        enableEditing: true,
        filterFn: 'equals',
        filterVariant: 'multi-select',
        Cell: ({ cell }) => {
          const value = cell.getValue<string>();
          const displayMap: Record<string, string> = {
            new: 'New Eligible from BKMS (Age)',
            existing: 'Existing Student',
            'form-response': 'Form Response',
          };
          return displayMap[value] || value;
        },
      },
    ],
    []
  );



  const handleEditRowClick = (row: any) => {
    const currentIndex = nextLevelOptions.indexOf(row.original.currentLevel);
    const nextLevelDefault =
      currentIndex >= 0 && currentIndex < nextLevelOptions.length - 1
        ? nextLevelOptions[currentIndex + 1]
        : row.original.currentLevel;

    setEditRow({
      ...row.original,
      nextLevel: row.original.nextLevel || nextLevelDefault,
    });
    setIsOpen(true);
  };
  const handleClose = () => {
    setIsOpen(false);
    setEditRow(null);
  };

  const handleSave = () => {
    setIsOpen(false);
  };

  const handleChange = (field: keyof RegistrationDetails, value: string) => {
    setEditRow((prev) => ({
      ...(prev as RegistrationDetails),
      [field]: value,
    }));
  };

  return (
    <>
      <Title titleHeader="Registrations" />
      <GcPageContainer>
        <Box sx={{ mb: 1.5 }}>
          <GcFilterBar
            filters={filterDefs}
            values={filterValues}
            onValuesChange={setFilterValue}
            onClearAll={clearAllFilters}
            activeFilterCount={activeFilterCount}
            filterChips={filterChips}
          />
        </Box>
        <GcTable
          columns={columns}
          data={filteredRows}
          loading={loading}
          hideOnMobile={['clusterName', 'regionName', 'bkGroup', 'bkWing', 'paymentDate', 'registrationType']}
          maxHeight="53vh"
          toolbarActions={(table) => (
            <GcTooltip title="Export">
              <IconButton onClick={() => exportToCsv(table.getFilteredRowModel().rows, columns, 'GC_Registration')}>
                <FileDownloadIcon />
              </IconButton>
            </GcTooltip>
          )}
          tableOptions={{
            getRowId: (row) => String(row.bkId),
            onEditingRowSave: async () => {
              // No API call for inline edits; query cache is the source of truth
            },
            initialState: {
              showColumnFilters: true,
              columnPinning: { left: ['actions'] },
              columnVisibility: { bkGroup: false, bkWing: false, nextLevel: false },
              sorting: [{ id: 'batch', desc: false }],
            },
          }}
        />
      </GcPageContainer>
      <Dialog open={isOpen} onClose={handleClose} fullWidth>
          <DialogTitle>Update Registration</DialogTitle>
          <DialogContent>
            <Box display="flex" flexDirection="column" gap={2}>
              <TextField
                label="BKMS ID"
                value={editRow?.bkId || ''}
                fullWidth
                disabled
                variant="standard"
              />
              <TextField
                label="Full Name"
                value={`${editRow?.firstName} ${editRow?.middleName || ''} ${editRow?.lastName || ''}`}
                fullWidth
                disabled
                variant="standard"
              />
              <TextField
                label="Center / Region / Cluster"
                value={`${editRow?.centerName || ''} / ${editRow?.region || ''} / ${editRow?.cluster || ''}`}
                fullWidth
                disabled
                variant="standard"
              />
              <TextField
                label="Current Level"
                value={editRow?.currentLevel || ''}
                fullWidth
                disabled
                variant="standard"
              />
              <TextField
                select
                label="Next Level"
                value={editRow?.nextLevel || ''}
                onChange={(e) => handleChange('nextLevel', e.target.value)}
                fullWidth
                variant="standard"
              >
                {filteredNextLevelOptions.map((level) => (
                  <MenuItem key={level} value={level}>
                    {level}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="Registration Type"
                value={editRow?.registrationType || ''}
                onChange={(e) =>
                  handleChange('registrationType', e.target.value)
                }
                fullWidth
                variant="standard"
              >
                <MenuItem value="new">New Eligible from BKMS (Age)</MenuItem>
                <MenuItem value="existing">Existing Student</MenuItem>
                <MenuItem value="form-response">Form Response</MenuItem>
              </TextField>
              <Box sx={{ marginTop: '16px' }}>
                <Checkbox
                  checked={editRow?.reviewedByRGCL === 'Yes'} // Check if 'isChecked' is true or false
                  onChange={(e) =>
                    handleChange(
                      'reviewedByRGCL',
                      e.target.checked ? 'Yes' : 'No'
                    )
                  }
                />
                Reviewed By RGCL
              </Box>
            </Box>
          </DialogContent>

          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button onClick={handleSave} variant="contained" startIcon={<SaveIcon />} color="primary">
              Save
            </Button>
          </DialogActions>
        </Dialog>
    </>
  );
};

export default RegistrationPage;
