import { useEffect, useMemo, useRef, useState } from 'react';
import { RegistrationDetails, User } from '../../common/types/types';
import {
  Box,
  Checkbox,
  IconButton,
  MenuItem,
  Select,
  SelectChangeEvent,
} from '@mui/material';
import Title from '../../common/components/Title';
import GcPageContainer from '../../common/components/GcPageContainer';
// import {
//   fetchRegistrationsByCenter,
//   updateRegistration,
// } from "../../api/registrationData";
import RegistrationData from '../../api/MockData/RegistrationData.json';
import { MRT_ColumnDef } from 'material-react-table';
import GcTooltip from '../../common/components/Tooltip';
import { FileDownload as FileDownloadIcon } from '@mui/icons-material';
import { fetchRegistrations } from '../../api/registration/registration';
import { useSelector } from 'react-redux';
import { getUserProfile } from '../../redux/userSlice';
import { updateDistributionList } from '../../api/bookDistribution/distributionList';
import { capitalize } from 'lodash';
import { GcTable, exportToCsv } from '../../common/components/GcTable';
import { GcStatusBadge } from '../../common/components/Badges';
import GcFilterBar from '../../common/components/GcFilterBar';
import { useGcFilters } from '../../common/components/GcFilterBar/useGcFilters';

const BookDistributionPage = () => {
  const userProfile = useSelector(getUserProfile);
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Derive unique filter options from loaded data
  const uniqueStatuses = useMemo(
    () => Array.from(new Set(rows.map((r) => r.status).filter(Boolean))).sort(),
    [rows],
  );
  const uniqueRegions = useMemo(
    () => Array.from(new Set(rows.map((r) => r.regionName).filter(Boolean))).sort(),
    [rows],
  );
  const uniqueBatches = useMemo(
    () => Array.from(new Set(rows.map((r) => r.batch).filter(Boolean))).sort(),
    [rows],
  );

  const filterDefs = useMemo(
    () => [
      { id: 'status', label: 'Status', type: 'multi-select' as const, options: uniqueStatuses },
      { id: 'regionName', label: 'Region', type: 'multi-select' as const, options: uniqueRegions },
      { id: 'batch', label: 'Batch', type: 'multi-select' as const, options: uniqueBatches },
    ],
    [uniqueStatuses, uniqueRegions, uniqueBatches],
  );

  const { filterValues, setFilterValue, clearAllFilters, activeFilterCount, filterChips } =
    useGcFilters(filterDefs);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      for (const def of filterDefs) {
        const selected = filterValues[def.id] ?? [];
        if (selected.length > 0 && !selected.includes(row[def.id])) return false;
      }
      return true;
    });
  }, [rows, filterValues, filterDefs]);

  const columns = useMemo<MRT_ColumnDef<RegistrationDetails>[]>(
    () => [
      {
        accessorKey: 'bkWing',
        header: 'Wing',
        size: 90,
        enableEditing: false,
      },
      {
        accessorKey: 'regionName',
        header: 'Region',
        size: 100,
        enableEditing: false,
        filterVariant: 'multi-select',
      },
      {
        accessorKey: 'clusterName',
        header: 'Cluster',
        size: 125,
        enableEditing: false,
        filterVariant: 'select',
      },
      {
        accessorKey: 'centerName',
        header: 'Center',
        size: 125,
        enableEditing: false,
      },
      {
        accessorKey: 'batch',
        header: 'Batch',
        size: 125,
        enableEditing: false,
        filterVariant: 'select',
      },
      {
        accessorKey: 'bkId',
        header: 'BK ID',
        size: 100,
        enableEditing: false,
        filterFn: 'startsWith',
      },
      {
        id: 'fullName',
        header: 'Name',
        size: 200,
        enableEditing: false,
        accessorFn: (row) =>
          [row.firstName, row.middleName, row.lastName]
            .filter(Boolean)
            .join(' '),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 125,
        enableEditing: false,
        Cell: ({ cell }) => <GcStatusBadge status={cell.getValue<string>()} />,
      },
      {
        accessorKey: 'registrationType',
        header: 'Type',
        size: 125,
        enableEditing: false,
        filterVariant: 'select',
        accessorFn: (row) => capitalize(row.registrationType),
      },
      {
        accessorKey: 'levelConfirmation',
        header: 'Level Confirmation',
        size: 175,
        enableEditing: false,
        filterVariant: 'select',
        Cell: ({ cell, row }) => {
          const currentValue = cell.getValue<string>();
          const { bkId, registrationId, batch, levelConfirmedBy } =
            row.original;
          const userEmail = userProfile?.mail;
          const userRole = userProfile?.role?.toLowerCase();
          const canEdit =
            (!batch || batch === '') &&
            (userRole === 'rgc' ||
              userRole === 'cgc' ||
              userRole === 'gc' ||
              userRole === 'it-admin' ||
              (userRole === 'gk' && !levelConfirmedBy));
          const handleChange = async (event: SelectChangeEvent) => {
            const newValue = event.target.value;
            const updatedFields = {
              levelConfirmation: newValue,
              levelConfirmedBy: userEmail,
            };
            setRows((prevRows) =>
              prevRows.map((r) =>
                r.bkId === bkId ? { ...r, ...updatedFields } : r
              )
            );
            updateDistributionList(
              row.original.registrationId,
              newValue,
              undefined
            );
          };
          return (
            <Select
              value={currentValue}
              onChange={handleChange}
              size="small"
              fullWidth
              disabled={!canEdit}
            >
              {['L1', 'L2', 'L3', 'L4', 'L5', 'L6'].map((level) => (
                <MenuItem key={level} value={level}>
                  {level}
                </MenuItem>
              ))}
            </Select>
          );
        },
      },
      {
        accessorKey: 'levelConfirmedBy',
        header: 'Confirmed By',
        size: 175,
        enableEditing: false,
      },
      {
        accessorKey: 'bookDistributed',
        header: 'Book Distributed',
        size: 150,
        enableEditing: false,
        Cell: ({ cell, row }) => {
          const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
            const newValue = event.target.checked;
            setRows((prevRows) =>
              prevRows.map((r) =>
                r.bkId === row.original.bkId
                  ? {
                      ...r,
                      bookDistributed: newValue ? 'Y' : 'N',
                      bookDistributedDate: newValue
                        ? new Date().toISOString()
                        : null,
                      bookDistributedBy: newValue ? userProfile?.mail : null,
                    }
                  : r
              )
            );
            updateDistributionList(
              row.original.registrationId,
              '',
              newValue ? 'Yes' : 'No'
            );
          };
          return (
            <Checkbox
              checked={cell.getValue<string>() === 'Y'}
              onChange={handleChange}
            />
          );
        },
      },
      {
        accessorKey: 'bookDistributedBy',
        header: 'Distributed By',
        size: 200,
        enableEditing: false,
      },
      {
        accessorKey: 'bookDistributedDate',
        header: 'Updated Date',
        size: 150,
        enableEditing: false,
        Cell: ({ cell }) => {
          const value = cell.getValue() as string | number | null;
          return value ? new Date(value).toLocaleDateString() : '';
        },
      },
    ],
    []
  );


  useEffect(() => {
    // Set initial rows with empty array
    setRows([]);

    const fetchData = async () => {
      try {
        // const data = RegistrationData;
        const data = await fetchRegistrations();
        const filteredData = data.filter(
          (row) =>
            row.status === 'Registered' ||
            row.status === 'Pending Liability Form'
        );
        const rowsWithIds = filteredData.map((row, index) => ({
          ...row,
          id: index,
        }));
        setRows(rowsWithIds);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching results:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <>
      <Title titleHeader="Book Distribution Student Summary" />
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
          hideOnMobile={['bkWing', 'regionName', 'clusterName', 'batch', 'status']}
          maxHeight="53vh"
          toolbarActions={(table) => (
            <GcTooltip title="Export">
              <IconButton onClick={() => exportToCsv(table.getFilteredRowModel().rows, columns, 'Distribution_Summary')}>
                <FileDownloadIcon />
              </IconButton>
            </GcTooltip>
          )}
          tableOptions={{
            enableColumnResizing: true,
            columnResizeMode: 'onChange',
            editDisplayMode: 'cell',
            enableEditing: true,
            initialState: {
              columnVisibility: { bkWing: false, regionName: false, clusterName: false, batch: false, status: false },
            },
          }}
        />
      </GcPageContainer>
    </>
  );
};

export default BookDistributionPage;
