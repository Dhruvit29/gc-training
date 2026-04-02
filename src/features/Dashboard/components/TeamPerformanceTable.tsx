import { useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { MRT_ColumnDef } from 'material-react-table';
import { useNavigate } from 'react-router-dom';
import { PATHS } from '../../../router/paths';
import { TeamRow } from '../hooks/useCenterSummary';
import { GcTable } from '../../../common/components/GcTable';

interface TeamPerformanceTableProps {
  rows: TeamRow[];
}

const TeamPerformanceTable = ({ rows }: TeamPerformanceTableProps) => {
  const navigate = useNavigate();

  const columns = useMemo<MRT_ColumnDef<TeamRow>[]>(
    () => [
      {
        accessorKey: 'className',
        header: 'Team / Class',
        minSize: 160,
      },
      {
        accessorKey: 'centerName',
        header: 'Center',
        minSize: 100,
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
            onClick={() =>
              navigate(PATHS.CLASSES_ATTENDANCE, { state: { classId: row.original.classId } })
            }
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
            onClick={() =>
              navigate(PATHS.CLASSES_GRADES, { state: { classId: row.original.classId } })
            }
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
            sorting: [{ id: 'className', desc: false }],
            columnPinning: { left: ['className'] },
          },
        }}
      />
    </Box>
  );
};

export default TeamPerformanceTable;
