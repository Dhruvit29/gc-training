import { useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { MRT_ColumnDef } from 'material-react-table';
import { useNavigate } from 'react-router-dom';
import { PATHS } from '../../../router/paths';
import { DashboardCenterItem } from '../../../api/dashboard/dashboardApi';
import { GcTable } from '../../../common/components/GcTable';

interface CenterPerformanceTableProps {
  rows: DashboardCenterItem[];
}

const CenterPerformanceTable = ({ rows }: CenterPerformanceTableProps) => {
  const navigate = useNavigate();

  const columns = useMemo<MRT_ColumnDef<DashboardCenterItem>[]>(
    () => [
      {
        accessorKey: 'centerName',
        header: 'Center',
        minSize: 160,
      },
      {
        accessorKey: 'totalTeams',
        header: 'Teams',
        minSize: 80,
      },
      {
        accessorKey: 'registrations',
        header: 'Registrations',
        minSize: 110,
      },
      {
        accessorKey: 'attendanceRate',
        header: 'Attendance %',
        minSize: 110,
        Cell: ({ row }) => (
          <Typography
            variant="body2"
            sx={{
              color: 'primary.main',
              cursor: 'pointer',
              '&:hover': { textDecoration: 'underline' },
            }}
            onClick={() => navigate(PATHS.CLASSES_ATTENDANCE)}
          >
            {Math.round(row.original.attendanceRate * 100)}%
          </Typography>
        ),
      },
      {
        accessorKey: 'gradeRate',
        header: 'Grades %',
        minSize: 100,
        Cell: ({ row }) => (
          <Typography
            variant="body2"
            sx={{
              color: 'primary.main',
              cursor: 'pointer',
              '&:hover': { textDecoration: 'underline' },
            }}
            onClick={() => navigate(PATHS.CLASSES_GRADES)}
          >
            {Math.round(row.original.gradeRate * 100)}%
          </Typography>
        ),
      },
    ],
    [navigate]
  );

  return (
    <Box sx={{ overflow: 'auto', width: '100%' }}>
      <GcTable
        columns={columns}
        data={rows}
        enablePagination={rows.length > 20}
        tableOptions={{
          enableSorting: true,
          muiTableContainerProps: { sx: { maxHeight: 400 } },
          initialState: {
            sorting: [{ id: 'centerName', desc: false }],
            columnPinning: { left: ['centerName'] },
          },
        }}
      />
    </Box>
  );
};

export default CenterPerformanceTable;
