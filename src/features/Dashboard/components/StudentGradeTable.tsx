import { useMemo } from 'react';
import { Box, IconButton } from '@mui/material';
import { FileDownload as FileDownloadIcon } from '@mui/icons-material';
import { MRT_ColumnDef, MRT_TableInstance } from 'material-react-table';
import GcTooltip from '../../../common/components/Tooltip';
import { StudentRecordForClass } from '../../../common/types/types';
import { GcTable } from '../../../common/components/GcTable';

interface StudentGradeTableProps {
  data: StudentRecordForClass[];
}

const StudentGradeTable = ({ data }: StudentGradeTableProps) => {
  const columns = useMemo<MRT_ColumnDef<StudentRecordForClass>[]>(
    () => [
      { accessorKey: 'BKID', header: 'BKID', maxSize: 20 },
      { accessorKey: 'Name', header: 'Student' },
      {
        header: 'Fall',
        muiTableHeadCellProps: {
          sx: {
            border: '2px solid rgba(224,224,224,1)',
            fontWeight: 'bold',
            textAlign: 'center',
          },
        },
        columns: [
          {
            accessorKey: 'FAttendance',
            header: 'Attendance',
            muiTableBodyCellProps: { sx: { borderLeft: '2px solid rgba(224,224,224,1)' } },
            muiTableHeadCellProps: { sx: { borderLeft: '2px solid rgba(224,224,224,1)' } },
            maxSize: 20,
          },
          {
            accessorKey: 'FHWTotal',
            header: 'HW Total',
            Header: () => (<>HW<br />Total</>),
            maxSize: 20,
          },
          {
            accessorKey: 'Qz1',
            header: 'Quiz 1',
            Header: () => (<>Quiz<br />1</>),
            maxSize: 20,
          },
          {
            accessorKey: 'Qz2',
            header: 'Quiz 2',
            Header: () => (<>Quiz<br />2</>),
            maxSize: 20,
          },
          { accessorKey: 'Orl1', header: 'Oral', maxSize: 20 },
          { accessorKey: 'FTExam', header: 'Written', maxSize: 20 },
          {
            accessorKey: 'FTTotal',
            header: 'Total',
            muiTableBodyCellProps: { sx: { borderRight: '2px solid rgba(224,224,224,1)' } },
            muiTableHeadCellProps: { sx: { borderRight: '2px solid rgba(224,224,224,1)' } },
            maxSize: 20,
          },
        ],
      },
      {
        header: 'Spring',
        muiTableHeadCellProps: {
          sx: {
            border: '2px solid rgba(224,224,224,1)',
            fontWeight: 'bold',
            textAlign: 'center',
          },
        },
        columns: [
          {
            accessorKey: 'SAttendance',
            header: 'Attendance',
            muiTableBodyCellProps: { sx: { borderLeft: '2px solid rgba(224,224,224,1)' } },
            muiTableHeadCellProps: { sx: { borderLeft: '2px solid rgba(224,224,224,1)' } },
            maxSize: 20,
          },
          {
            accessorKey: 'SHWTotal',
            header: 'HW Total',
            Header: () => (<>HW<br />Total</>),
            maxSize: 20,
          },
          {
            accessorKey: 'Qz3',
            header: 'Quiz 3',
            Header: () => (<>Quiz<br />3</>),
            maxSize: 20,
          },
          {
            accessorKey: 'Qz4',
            header: 'Quiz 4',
            Header: () => (<>Quiz<br />4</>),
            maxSize: 20,
          },
          { accessorKey: 'QRL2', header: 'Oral', maxSize: 20 },
          { accessorKey: 'STExam', header: 'Written', maxSize: 20 },
          {
            accessorKey: 'STTotal',
            header: 'Total',
            muiTableBodyCellProps: { sx: { borderRight: '2px solid rgba(224,224,224,1)' } },
            muiTableHeadCellProps: { sx: { borderRight: '2px solid rgba(224,224,224,1)' } },
            maxSize: 20,
          },
        ],
      },
      { accessorKey: 'Total', header: 'Total', maxSize: 20 },
    ],
    []
  );

  const handleExportData = (table: MRT_TableInstance<StudentRecordForClass>) => {
    const filteredRows = table.getFilteredRowModel().rows;
    const visibleLeafColumns = table.getVisibleLeafColumns();
    const groupHeaders = visibleLeafColumns.map((col) => {
      const parent = col.parent?.columnDef?.header;
      return typeof parent === 'string' ? parent : '';
    });
    const leafHeaders = visibleLeafColumns.map((col) => {
      const h = col.columnDef.header;
      return typeof h === 'string' ? h : col.id;
    });
    const dataRows = filteredRows.map(({ original: row }) =>
      visibleLeafColumns
        .map((col) => {
          let val: unknown = '';
          if ('accessorKey' in col.columnDef && col.columnDef.accessorKey) {
            const key = col.columnDef.accessorKey as keyof StudentRecordForClass;
            val = row[key];
          }
          let safe = val ?? '';
          if (typeof safe === 'string') {
            safe = safe.replace(/"/g, '""').replace(/\n/g, ' ');
            return `"${safe}"`;
          }
          return safe;
        })
        .join(',')
    );
    const csv = [groupHeaders.join(','), leafHeaders.join(','), ...dataRows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const ts = new Date().toISOString().slice(0, 16).replace('T', ' ').replace(':', '-');
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Class_Grades_${ts}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    // Box with overflow:auto enables horizontal scrolling on mobile
    // while keeping the student name column pinned via MRT column pinning
    <Box sx={{ overflow: 'auto', width: '100%' }}>
      <GcTable
        columns={columns}
        data={data}
        enablePagination={false}
        toolbarActions={(table) => (
          <GcTooltip title="Export CSV">
            <IconButton onClick={() => handleExportData(table)}>
              <FileDownloadIcon />
            </IconButton>
          </GcTooltip>
        )}
        tableOptions={{
          columnResizeMode: 'onChange',
          renderBottomToolbar: false,
          initialState: {
            columnPinning: { left: ['BKID', 'Name'] },
            columnVisibility: { Total: false },
          },
        }}
      />
    </Box>
  );
};

export default StudentGradeTable;
