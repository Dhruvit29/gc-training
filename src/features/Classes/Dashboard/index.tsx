import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Grid2,
  IconButton,
  Typography,
} from '@mui/material';

import { FileDownload as FileDownloadIcon } from '@mui/icons-material';
import Title from '../../../common/components/Title';
import GcPageContainer from '../../../common/components/GcPageContainer';
import { StudentRecordForClass } from '../../../common/types/types';
import { useMemo, useState } from 'react';
import {
  MRT_ColumnDef,
  MRT_TableInstance,
} from 'material-react-table';
import Speedometer from '../../../common/components/Speedometer';
import GcTooltip from '../../../common/components/Tooltip';
import { GcTable } from '../../../common/components/GcTable';

const mockData: Record<string, StudentRecordForClass[]> = {
  'Level 1': [
    {
      BKID: 45,
      Name: 'Het',
      Center: 'Center A',
      Qz1: 10,
      Qz2: 10,
      Orl1: 10,
      FTExam: 10,
      Qz3: 10,
      Qz4: 10,
      QRL2: 10,
      STExam: 10,
      FTTotal: 10,
      STTotal: 10,
      Total: 10,
      Percent: '10%',
    },
    {
      BKID: 46,
      Name: 'Yash',
      Center: 'Center A',
      Qz1: 9,
      Qz2: 8,
      Orl1: 10,
      FTExam: 9,
      Qz3: 9,
      Qz4: 10,
      QRL2: 9,
      STExam: 10,
      FTTotal: 9,
      STTotal: 10,
      Total: 9,
      Percent: '9%',
    },
    {
      BKID: 47,
      Name: 'Prit',
      Center: 'Center B',
      Qz1: 10,
      Qz2: 9,
      Orl1: 9,
      FTExam: 10,
      Qz3: 10,
      Qz4: 9,
      QRL2: 10,
      STExam: 9,
      FTTotal: 10,
      STTotal: 9,
      Total: 9,
      Percent: '9%',
    },
    {
      BKID: 48,
      Name: 'Om',
      Center: 'Center B',
      Qz1: 8,
      Qz2: 9,
      Orl1: 8,
      FTExam: 9,
      Qz3: 8,
      Qz4: 9,
      QRL2: 8,
      STExam: 9,
      FTTotal: 8,
      STTotal: 9,
      Total: 8,
      Percent: '8%',
    },
    {
      BKID: 49,
      Name: 'Parth',
      Center: 'Center C',
      Qz1: 9,
      Qz2: 9,
      Orl1: 10,
      FTExam: 9,
      Qz3: 9,
      Qz4: 9,
      QRL2: 9,
      STExam: 9,
      FTTotal: 9,
      STTotal: 9,
      Total: 9,
      Percent: '9%',
    },
    {
      BKID: 50,
      Name: 'Moksh',
      Center: 'Center C',
      Qz1: 10,
      Qz2: 10,
      Orl1: 10,
      FTExam: 10,
      Qz3: 10,
      Qz4: 10,
      QRL2: 10,
      STExam: 10,
      FTTotal: 10,
      STTotal: 10,
      Total: 10,
      Percent: '10%',
    },
    {
      BKID: 70,
      Name: 'Raj',
      Center: 'Center D',
      Qz1: 0,
      Qz2: 0,
      Orl1: 0,
      FTExam: 0,
      Qz3: 0,
      Qz4: 0,
      QRL2: 0,
      STExam: 0,
      FTTotal: 0,
      STTotal: 0,
      Total: 0,
      Percent: '0%',
    },
  ],
  'Level 2': [
    {
      BKID: 51,
      Name: 'Dev',
      Center: 'Center A',
      Qz1: 9,
      Qz2: 9,
      Orl1: 8,
      FTExam: 9,
      Qz3: 9,
      Qz4: 9,
      QRL2: 8,
      STExam: 9,
      FTTotal: 9,
      STTotal: 9,
      Total: 9,
      Percent: '9%',
    },
    {
      BKID: 52,
      Name: 'Heet',
      Center: 'Center A',
      Qz1: 10,
      Qz2: 10,
      Orl1: 9,
      FTExam: 10,
      Qz3: 10,
      Qz4: 10,
      QRL2: 9,
      STExam: 10,
      FTTotal: 10,
      STTotal: 10,
      Total: 10,
      Percent: '10%',
    },
    {
      BKID: 53,
      Name: 'Jay',
      Center: 'Center B',
      Qz1: 8,
      Qz2: 9,
      Orl1: 8,
      FTExam: 8,
      Qz3: 9,
      Qz4: 8,
      QRL2: 8,
      STExam: 8,
      FTTotal: 8,
      STTotal: 8,
      Total: 8,
      Percent: '8%',
    },
    {
      BKID: 54,
      Name: 'Ravi',
      Center: 'Center B',
      Qz1: 10,
      Qz2: 9,
      Orl1: 10,
      FTExam: 10,
      Qz3: 9,
      Qz4: 10,
      QRL2: 10,
      STExam: 10,
      FTTotal: 10,
      STTotal: 10,
      Total: 10,
      Percent: '10%',
    },
    {
      BKID: 55,
      Name: 'Neel',
      Center: 'Center C',
      Qz1: 9,
      Qz2: 8,
      Orl1: 9,
      FTExam: 9,
      Qz3: 8,
      Qz4: 9,
      QRL2: 9,
      STExam: 9,
      FTTotal: 9,
      STTotal: 9,
      Total: 9,
      Percent: '9%',
    },
    {
      BKID: 56,
      Name: 'Rohan',
      Center: 'Center C',
      Qz1: 10,
      Qz2: 10,
      Orl1: 10,
      FTExam: 10,
      Qz3: 10,
      Qz4: 10,
      QRL2: 10,
      STExam: 10,
      FTTotal: 10,
      STTotal: 10,
      Total: 10,
      Percent: '10%',
    },
  ],
};

const Dashboard: React.FC = () => {
  const teacherClasses = ['Level 1', 'Level 2'];

  const [selectedClass, setSelectedClass] = useState<string | null>(
    teacherClasses[0] || null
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
            const accessorKey = col.columnDef
              .accessorKey as keyof StudentRecordForClass;
            val = row[accessorKey];
          }
          let safeVal = val ?? '';
          if (typeof safeVal === 'string') {
            safeVal = safeVal.replace(/"/g, '""').replace(/\n/g, ' ');
            return `"${safeVal}"`;
          }
          return safeVal;
        })
        .join(',')
    );
    const csvContent = [
      groupHeaders.join(','),
      leafHeaders.join(','),
      ...dataRows,
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const now = new Date();
    const timestamp = now
      .toISOString()
      .slice(0, 16)
      .replace('T', ' ')
      .replace(':', '-');
    const filename = `My_Class_${timestamp}.csv`;
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns = useMemo<MRT_ColumnDef<StudentRecordForClass>[]>(
    () => [
      {
        accessorKey: 'BKID',
        header: 'BKID',
        maxSize: 20,
      },
      { accessorKey: 'Name', header: 'Student' },
      // { accessorKey: 'Center', header: 'Center' },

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
            muiTableBodyCellProps: {
              sx: { borderLeft: '2px solid rgba(224,224,224,1)' },
            },
            muiTableHeadCellProps: {
              sx: { borderLeft: '2px solid rgba(224,224,224,1)' },
            },
            maxSize: 20,
          },
          {
            accessorKey: 'FHWTotal',
            header: 'HW Total',
            Header: () => (
              <>
                HW
                <br />
                Total
              </>
            ),
            maxSize: 20,
          },
          {
            accessorKey: 'Qz1',
            header: 'Quiz 1',

            Header: () => (
              <>
                Quiz
                <br />1
              </>
            ),
            maxSize: 20,
          },
          {
            accessorKey: 'Qz2',
            header: 'Quiz 2',
            Header: () => (
              <>
                Quiz
                <br />2
              </>
            ),
            maxSize: 20,
          },
          {
            accessorKey: 'Orl1',
            header: 'Oral',

            maxSize: 20,
          },
          {
            accessorKey: 'FTExam',
            header: 'Written',

            maxSize: 20,
          },
          {
            accessorKey: 'FTTotal',
            header: 'Total',
            muiTableBodyCellProps: {
              sx: { borderRight: '2px solid rgba(224,224,224,1)' },
            },
            muiTableHeadCellProps: {
              sx: { borderRight: '2px solid rgba(224,224,224,1)' },
            },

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
            muiTableBodyCellProps: {
              sx: { borderLeft: '2px solid rgba(224,224,224,1)' },
            },
            muiTableHeadCellProps: {
              sx: { borderLeft: '2px solid rgba(224,224,224,1)' },
            },
            maxSize: 20,
          },
          {
            accessorKey: 'SHWTotal',
            header: 'HW Total',
            Header: () => (
              <>
                HW
                <br />
                Total
              </>
            ),
            maxSize: 20,
          },
          {
            accessorKey: 'Qz3',
            header: 'Quiz 3',

            Header: () => (
              <>
                Quiz
                <br />3
              </>
            ),
            maxSize: 20,
          },
          {
            accessorKey: 'Qz4',
            header: 'Quiz 4',
            Header: () => (
              <>
                Quiz
                <br />4
              </>
            ),
            maxSize: 20,
          },
          {
            accessorKey: 'QRL2',
            header: 'Oral',

            maxSize: 20,
          },
          {
            accessorKey: 'STExam',
            header: 'Written',

            maxSize: 20,
          },

          {
            accessorKey: 'STTotal',
            header: 'Total',
            muiTableBodyCellProps: {
              sx: { borderRight: '2px solid rgba(224,224,224,1)' },
            },
            muiTableHeadCellProps: {
              sx: { borderRight: '2px solid rgba(224,224,224,1)' },
            },

            maxSize: 20,
          },
        ],
      },

      { accessorKey: 'Total', header: 'Total', maxSize: 20 },
    ],
    []
  );


  return (
    <>
      <Title titleHeader="My Classes" />
      <GcPageContainer sx={{ overflow: 'hidden' }}>
        <Box
          display="flex"
          gap={2}
          justifyContent="center"
          sx={{
            position: 'sticky',
            top: 0,
            bgcolor: 'background.paper',
            zIndex: 10,
            py: 1,
            borderBottom: (t) => `2px solid ${t.palette.divider}`,
          }}
        >
          {teacherClasses.map((cls) => (
            <Button
              key={cls}
              variant={selectedClass === cls ? 'contained' : 'outlined'}
              onClick={() => setSelectedClass(cls)}
            >
              {cls}
            </Button>
          ))}
        </Box>
        {selectedClass && (
          <Box sx={{ maxHeight: 'calc(73vh - 56px)', overflowY: 'auto', overflowX: 'hidden', boxSizing: 'border-box', width: '100%' }}>
            <Card variant="outlined" sx={{ p: 1.5, m: 1 }}>
              <Grid2
                container
                spacing={2}
                alignItems="center"
                justifyContent="center"
              >
                <Grid2
                  size={{ xs: 12, md: 5 }}
                  sx={{
                    borderRight: { xs: 'none', md: '1px solid #ccc' },
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <CardContent>
                    <Box
                      display="grid"
                      gridTemplateColumns="max-content 10px auto"
                      rowGap={0.5}
                      alignItems="center"
                    >
                      <Box textAlign="right" fontWeight="bold">
                        Center
                      </Box>
                      <Box>:</Box>
                      <Box>Toronto</Box>
                      <Box textAlign="right" fontWeight="bold">
                        Class
                      </Box>
                      <Box>:</Box>
                      <Box>TOR.{selectedClass}</Box>

                      <Box textAlign="right" fontWeight="bold">
                        Registered students
                      </Box>
                      <Box>:</Box>
                      <Box>{mockData[selectedClass]?.length || 0}</Box>

                      <Box textAlign="right" fontWeight="bold">
                        Karyakar
                      </Box>
                      <Box>:</Box>
                      <Box>Rajesh Patel</Box>

                      <Box textAlign="right" fontWeight="bold">
                        GC
                      </Box>
                      <Box>:</Box>
                      <Box>Dinesh Patel</Box>
                    </Box>
                  </CardContent>
                </Grid2>

                <Grid2
                  size={{ xs: 6, md: 2.5 }}
                  sx={{ display: 'flex', justifyContent: 'center' }}
                >
                  <Speedometer label="Attendance" value={100} />
                </Grid2>

                <Grid2
                  size={{ xs: 6, md: 2.5 }}
                  sx={{ display: 'flex', justifyContent: 'center' }}
                >
                  <Speedometer label="Avg Score" value={50} />
                </Grid2>

                <Grid2
                  size={{ xs: 12, md: 2 }}
                  sx={{ display: 'flex', justifyContent: 'center' }}
                >
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Box sx={(theme) => ({
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      border: `4px solid ${theme.palette.tertiary?.main || '#ffaa17'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 1,
                      fontSize: 20,
                      fontWeight: 'bold',
                      bgcolor: 'white',
                      textAlign: 'center',
                    })}>{5}</Box>
                    <Typography variant="body2">Exam Pending</Typography>
                  </CardContent>
                </Grid2>
              </Grid2>
            </Card>
            <Card variant="outlined" sx={{ p: 1.5, m: 1 }}>
              <GcTable
                columns={columns}
                data={selectedClass ? mockData[selectedClass] || [] : []}
                enablePagination={false}
                toolbarActions={(table) => (
                  <GcTooltip title="Export">
                    <IconButton onClick={() => handleExportData(table)}>
                      <FileDownloadIcon />
                    </IconButton>
                  </GcTooltip>
                )}
                tableOptions={{
                  columnResizeMode: 'onChange',
                  renderBottomToolbar: false,
                  initialState: {
                    columnVisibility: { Total: false },
                  },
                }}
              />
            </Card>
            <Box
              sx={{
                position: 'sticky',
                bottom: 10,
                bgcolor: 'background.paper',
                zIndex: 10,
                py: 1,
                borderTop: (t) => `2px solid ${t.palette.divider}`,
                display: 'flex',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: 1,
              }}
            >
              {['Links', 'Attendance', 'Grades', 'Reports', 'Landing Page'].map(
                (label, idx) => (
                  <Button
                    key={idx}
                    variant="contained"
                    sx={{
                      flex: {
                        xs: '1 1 30%',
                        md: 'auto',
                      },
                      width: 'auto',
                    }}
                    onClick={() => {
                      if (label === 'Landing Page')
                        window.open(
                          'https://bapsyouth.sharepoint.com/sites/gujarati/SitePages/NA%20Gujarati%20Teachers%20Dashboard.aspx',
                          '_blank'
                        );
                    }}
                  >
                    {label}
                  </Button>
                )
              )}
            </Box>
          </Box>
        )}
      </GcPageContainer>
    </>
  );
};
export default Dashboard;
