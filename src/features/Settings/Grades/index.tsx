import { IconButton, Paper } from '@mui/material';
import Title from '../../../common/components/Title';
import { useEffect, useMemo, useState } from 'react';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { MRT_ColumnDef } from 'material-react-table';
import { GradeReport } from '../../../common/types/types';
import GcTooltip from '../../../common/components/Tooltip';
import { fetchAllGradingData } from '../../../api/reports/gradingApi';
import { GcTable, exportToCsv } from '../../../common/components/GcTable';

const Grades = () => {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchAllGradingData();
        setRows(data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching GRADES:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const columns = useMemo<MRT_ColumnDef<GradeReport>[]>(
    () => [
      {
        accessorKey: 'user.bkId',
        header: 'BK ID',
        filterFn: 'startsWith',
        size: 80,
      },
      {
        accessorKey: 'user.userName',
        header: 'User Name',
        filterFn: 'startsWith',
        size: 100,
      },
      {
        accessorKey: 'department',
        header: 'Department',
        filterFn: 'equals',
        size: 80,
      },
      {
        accessorKey: 'region.regionName',
        header: 'Region Name',
        filterVariant: 'autocomplete',
        size: 100,
      },
      {
        accessorKey: 'center.centerName',
        header: 'Center Name',
        filterVariant: 'autocomplete',
        size: 100,
      },
      {
        accessorKey: 'team',
        header: 'Team',
        filterVariant: 'autocomplete',
        size: 100,
      },
      {
        accessorKey: 'level',
        header: 'Level',
        filterVariant: 'autocomplete',
        size: 50,
      },
      { accessorKey: 'grades.fallAttendance', header: 'Fall Attendance', size: 80 },
      { accessorKey: 'grades.springAttendance', header: 'Spring Attendance', size: 80 },
      { accessorKey: 'grades.fallHwTotal', header: 'Fall HW Total', size: 80 },
      { accessorKey: 'grades.springHwTotal', header: 'Spring HW Total', size: 80 },
      { accessorKey: 'grades.quiz1', header: 'Quiz 1', size: 80 },
      { accessorKey: 'grades.quiz2', header: 'Quiz 2', size: 80 },
      { accessorKey: 'grades.quiz3', header: 'Quiz 3', size: 80 },
      { accessorKey: 'grades.quiz4', header: 'Quiz 4', size: 80 },
      { accessorKey: 'grades.fallOral', header: 'Fall Oral', size: 80 },
      { accessorKey: 'grades.fallWritten', header: 'Fall Written', size: 80 },
      { accessorKey: 'grades.springOral', header: 'Spring Oral', size: 80 },
      { accessorKey: 'grades.springWritten', header: 'Spring Written', size: 80 },
      { accessorKey: 'grades.fallTotal', header: 'Fall Total', size: 80 },
      { accessorKey: 'grades.springTotal', header: 'Spring Total', size: 80 },
      {
        accessorKey: 'grades.total',
        header: 'Total',
        size: 80,
        filterVariant: 'range',
        Cell: ({ row }) => row.original.grades.total / 2,
      },
    ],
    []
  );

  return (
    <>
      <Title titleHeader="Grades" />
      <Paper elevation={6} sx={{ maxHeight: '73vh', width: '100%', height: '100%', p: '10px', m: 1, overflow: 'auto' }}>
        <GcTable<GradeReport>
          columns={columns}
          data={rows}
          loading={loading}
          maxHeight="53vh"
          hideOnMobile={[
            'department',
            'region.regionName',
            'grades.fallAttendance',
            'grades.springAttendance',
            'grades.fallHwTotal',
            'grades.springHwTotal',
            'grades.quiz3',
            'grades.quiz4',
            'grades.fallOral',
            'grades.fallWritten',
            'grades.springOral',
            'grades.springWritten',
          ]}
          toolbarActions={(table) => (
            <GcTooltip title="Export">
              <IconButton
                onClick={() =>
                  exportToCsv(table.getFilteredRowModel().rows, columns, 'Grades')
                }
              >
                <FileDownloadIcon />
              </IconButton>
            </GcTooltip>
          )}
        />
      </Paper>
    </>
  );
};

export default Grades;
