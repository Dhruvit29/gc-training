import { useEffect, useRef, useState } from 'react';
import Title from '../../../common/components/Title';
import {
  DataGrid,
  GridColDef,
  GridRenderCellParams,
  GridRowModel,
  GridToolbarContainer,
  GridToolbarExport,
  useGridApiContext,
} from '@mui/x-data-grid';
import { fetchInquiries, updateInquiries } from '../../../api/supportAPI';
import { Box, MenuItem, Paper, Select, SelectChangeEvent } from '@mui/material';
import supportData from '../../../api/MockData/SupportData.json';
import { User } from '../../../common/types/types';

export interface InquiryRow {
  id: number;
  inqId: number;
  createdDate: string;
  inquiryTopic: string;
  inquirySubTopic: string;
  comment: string;
  assignedTo: string;
  assignedToname: string | undefined;
  inquiryBy: string;
  inquiryStatus: string;
  department: string;
}

const Inquiries = () => {
  const [paginationModel, setPaginationModel] = useState({
    pageSize: 10,
    page: 0,
  });
  const [rows, setRows] = useState<InquiryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filteredRows, setFilteredRows] = useState<InquiryRow[]>([]);
  const dataGridRef = useRef<HTMLDivElement>(null);
  const [user, setUser] = useState<User>();
  const [role, setRole] = useState('');

  const getRole = () => {
    if (role === '') {
      const userProfile = window.localStorage.getItem('userProfile');
      if (userProfile) {
        setUser(JSON.parse(userProfile));
        setRole(user?.role || '');
      }
    }
    return role;
  };

  const assignedToOptions = [
    { value: 'dr2879001@edu.na.baps.org', label: 'Dhruvit Rajpura' },
    { value: 'md1992001@edu.na.baps.org', label: 'Mahesh Dalwadi' },
    { value: 'np3880001@edu.na.baps.org', label: 'Nikunj Patel' },
    { value: 'np1905001@edu.na.baps.org', label: 'Niraj Patel' },
    { value: 'rp0430001@edu.na.baps.org', label: 'Rutvij Patel' },
    { value: 'yp1020001@edu.na.baps.org', label: 'Yogesh Patel' },
  ];

  function AssignedTo(props: GridRenderCellParams) {
    let { id, value, field } = props;
    const apiRef = useGridApiContext();
    //const [assignedTo, setAssignedTo] = useState(params.value);
    //console.log(value);
    const handleassignedToChange = async (event: SelectChangeEvent) => {
      await apiRef.current.setEditCellValue({
        id,
        field,
        value: event.target.value,
      });
      apiRef.current.stopCellEditMode({ id, field });
      //console.log(value);
    };

    return (
      <Select
        value={value}
        onChange={handleassignedToChange}
        size="medium"
        sx={{ height: 1, width: 180 }}
        native
        autoFocus
      >
        {assignedToOptions.map((option) => (
          <option key={option.value} value={option.label}>
            {option.label}
          </option>
        ))}
      </Select>
    );
  }

  const columns: GridColDef[] = [
    { field: 'inqId', headerName: 'INQ ID', width: 50, hideable: false },
    {
      field: 'createdDate',
      headerName: 'Inq Date',
      width: 90,
      valueFormatter: (params) =>
        params ? new Date(params).toLocaleDateString() : '',
    },
    { field: 'inquiryTopic', headerName: 'Topic', width: 150, hideable: false },
    {
      field: 'inquirySubTopic',
      headerName: 'Sub Topic',
      width: 200,
      hideable: false,
    },
    { field: 'comment', headerName: 'Comment', width: 350, hideable: false },
    {
      field: 'assignedToname',
      headerName: 'Assigned To',
      width: 200,
      hideable: false,
      editable: true,
      //valueGetter : (params) => { return assignedToOptions.find(item=> item.value === params)?.label},
      //valueSetter : (params) => { return assignedToOptions.find(item=> item.label === params)?.value},
      //return assignedToOptions.find(item=> item.value === params.value).label;
      //renderCell : (params) => (<AssignedTo {...params} />),
      //type: 'singleSelect',
      //valueOptions: assignedToOptions,
      renderEditCell: (params) => <AssignedTo {...params} />,
      // valueFormatter: ({ value, field }) => {
      //   if (value) {
      //     const option = assignedToOptions.find(
      //       ({ value: optionValue }) => optionValue === value
      //     );

      //     return option && option?.label;
      //   }
      // }
    },
    {
      field: 'inquiryBy',
      headerName: 'Submitted By',
      width: 220,
      hideable: false,
    },
    {
      field: 'inquiryStatus',
      headerName: 'Status',
      width: 95,
      hideable: false,
      editable: true,
      type: 'singleSelect',
      valueOptions: [
        'Select',
        'New',
        'Assigned',
        'Pending',
        'In Progress',
        'Complete',
      ],
    },
    {
      field: 'department',
      headerName: 'Department',
      width: 100,
      hideable: false,
    },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        //const data = supportData; // Mock data
        const data = await fetchInquiries();
        const rowsWithIds = data.map((row, index) => ({
          ...row,
          id: index,
          assignedToname: assignedToOptions.find(
            ({ value: optionValue }) => optionValue === row.assignedTo
          )?.label,
        }));
        setFilteredRows(rowsWithIds);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching results:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getRowId = (row: InquiryRow) => row.id;

  const handlePaginationModelChange = (model: { page: number; pageSize: number }) => {
    setPaginationModel(model);
    if (dataGridRef.current) {
      dataGridRef.current.scrollTo(0, 0); // Scroll to top when page size or page changes
    }
  };

  const processRowUpdate = async (
    newRow: InquiryRow,
    originalRow: InquiryRow
  ): Promise<InquiryRow> => {
    const { assignedTo, inquiryStatus, assignedToname } = newRow;
    const emailassignedTo = assignedToOptions.find(
      (item) => item.label === assignedToname
    )?.value;

    const updatedRow: InquiryRow = {
      ...newRow,
      assignedTo: emailassignedTo ?? assignedTo,
      inquiryStatus,
      assignedToname,
    };
    console.log(assignedTo);
    console.log(updatedRow.assignedTo);
    setRows(rows.map((row) => (row.id === newRow.id ? updatedRow : row)));
    if (
      updatedRow.assignedTo !== originalRow.assignedTo ||
      inquiryStatus !== originalRow.inquiryStatus
    ) {
      await updateInquiries(
        String(updatedRow.inqId),
        emailassignedTo as string,
        updatedRow.inquiryStatus
      );
    }

    return updatedRow;
  };
  const CustomToolbar = () => (
    <GridToolbarContainer>
      <Box sx={{ flexGrow: 1 }} />
      <GridToolbarExport
        //style={{ display: 'flex', justifyContent: 'flex-end' }}
        printOptions={{ disableToolbarButton: true }}
        csvOptions={{
          fileName: 'Inquires Data File',
        }}
      />
    </GridToolbarContainer>
  );
  return (
    <>
      <Title titleHeader="Inquiries" />
      <Paper elevation={6} sx={{ width: '-webkit-fill-available', height: '72vh', m: 1, overflowY: 'scroll' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginTop: 10,
            marginBottom: 10,
            width: '100%',
          }}
        >
          <DataGrid
            density="compact"
            autoHeight
            getRowHeight={() => 'auto'}
            sx={{
              margin: '1em',
              '.MuiDataGrid-footerContainer p': {
                'margin-bottom': '0',
              },
              '& .MuiDataGrid-columnHeaderTitle': {
                whiteSpace: 'normal',
                lineHeight: 'normal',
              },
              '& .MuiDataGrid-columnHeader': {
                // Forced to use important since overriding inline styles
                height: 'unset !important',
              },
              '& .MuiDataGrid-columnHeaders': {
                // Forced to use important since overriding inline styles
                maxHeight: '168px !important',
              },
              display: 'grid',
            }}
            initialState={{
              columns: {
                columnVisibilityModel: {
                  department: getRole() === 'it-admin',
                },
              },
            }}
            rows={filteredRows}
            columns={[...columns]}
            pagination
            pageSizeOptions={[10, 20, 50]}
            editMode="row"
            rowCount={filteredRows.length}
            paginationModel={paginationModel}
            onPaginationModelChange={handlePaginationModelChange}
            getRowId={getRowId}
            processRowUpdate={processRowUpdate}
            slots={{
              toolbar: CustomToolbar,
            }}
            // loading={loading}
          />
        </div>
      </Paper>
    </>
  );
};

export default Inquiries;
