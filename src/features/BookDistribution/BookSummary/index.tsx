import { useEffect, useState, useMemo } from 'react';

import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  TextField,
  IconButton,
  Box,
  Checkbox,
  Grid,
  Typography,
  Grid2,
} from '@mui/material';

import {
  Edit as EditIcon,
  FileDownload as FileDownloadIcon,
  CheckBoxRounded as CheckBoxRoundedIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
// import {
//   fetchBookSummaryData,
//   updateBookSummaryData,
// } from "../../../api/booksummary";
import BookSummaryData from '../../../api/MockData/BookSummaryData.json';

import Title from '../../../common/components/Title';
import GcPageContainer from '../../../common/components/GcPageContainer';
import { ClusterData } from '../../../common/types/types';
import { MRT_ColumnDef, MRT_TableInstance } from 'material-react-table';
import GcTooltip from '../../../common/components/Tooltip';
import { formatDateWithLocalTimezone } from '../../../common/util/daysUtils';
import UpdateDateField from '../../../common/components/UpdateDateField';
import {
  fetchBookSummaryData,
  updateBookSummaryData,
} from '../../../api/bookDistribution/booksummary';
import { GcTable } from '../../../common/components/GcTable';

const BookSummaryPage = () => {
  const [rows, setRows] = useState<ClusterData[]>([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState<ClusterData | null>(null);
  const columns = useMemo<MRT_ColumnDef<ClusterData>[]>(
    () => [
      {
        id: 'actions',
        header: '',
        size: 50,
        enableColumnActions: false,
        enableSorting: false,
        enableResizing: false,
        Cell: ({ row }) => (
          <GcTooltip title="Update">
            <IconButton onClick={() => handleEditRowClick(row)}>
              <EditIcon />
            </IconButton>
          </GcTooltip>
        ),
      },
      {
        accessorKey: 'clusterName',
        header: 'Cluster',
        size: 125,
        enableEditing: false,
      },
      {
        accessorKey: 'batch',
        header: 'Batch',
        size: 125,
        enableEditing: false,
      },
      {
        accessorKey: 'total',
        header: 'Total Books',
        size: 100,
        Header: () => (
          <>
            Total
            <br />
            Books
          </>
        ),
        enableEditing: false,
      },
      {
        accessorKey: 'orderDate',
        header: 'Order Date',
        Header: () => (
          <>
            Order
            <br />
            Date
          </>
        ),
        size: 150,
        enableEditing: true,
        Cell: ({ cell }) => {
          const value = cell.getValue() as string | number | null;
          return value ? new Date(value).toLocaleDateString() : '';
        },
      },
      {
        accessorKey: 'shippedDate',
        header: 'Shipped Date',
        Header: () => (
          <>
            Shipped
            <br />
            Date
          </>
        ),
        size: 150,
        enableEditing: true,
        Cell: ({ cell }) => {
          const value = cell.getValue() as string | number | null;
          return value ? new Date(value).toLocaleDateString() : '';
        },
      },
      {
        accessorKey: 'eboxes',
        header: 'EBoxes',
        size: 100,
        enableEditing: true,
      },
      {
        accessorKey: 'iboxes',
        header: 'IBooks',
        size: 100,
        enableEditing: true,
      },
      {
        id: 'boxes',
        header: 'Total Boxes',
        Header: () => (
          <>
            Total
            <br />
            Boxes
          </>
        ),
        size: 100,
        enableEditing: false,
        Cell: ({ row }) => {
          const eboxes = Number(row.original.eboxes) || 0;
          const iboxes = Number(row.original.iboxes) || 0;
          return eboxes + iboxes;
        },
      },
      {
        accessorKey: 'trackingNumber',
        header: 'Tracking Number',
        Header: () => (
          <>
            Tracking
            <br />
            Number
          </>
        ),
        size: 150,
        enableEditing: true,
      },
      {
        accessorKey: 'receivedClusterDate',
        header: 'Received @Cluster',
        Header: () => (
          <>
            Received
            <br />
            @Cluster
          </>
        ),
        size: 150,
        enableEditing: true,
        Cell: ({ cell }) => {
          const value = cell.getValue() as string | number | null;
          return value ? new Date(value).toLocaleDateString() : '';
        },
      },
      {
        accessorKey: 'verified',
        header: 'Verified',
        size: 100,
        enableEditing: true,
        Cell: ({ cell }) => {
          const value = cell.getValue() as string | null;
          return value === 'Y' ? (
            <CheckBoxRoundedIcon sx={{ color: 'green' }} />
          ) : (
            ''
          );
        },
      },
    ],
    []
  );
  const renderDetailPanel: React.FC<{ row: any }> = ({ row }) => {
    const summary = row.original.centerSummary;
    const wings = ['Bal', 'Balika'] as const;
    return (
      <Box sx={{ px: 5, width: '100%' }}>
        <Box sx={{ display: 'flex', gap: '5rem' }}>
          {wings.map((wing) => {
            const rows = summary.filter((s) => s.bkWing === wing);
            const totals = rows.reduce(
              (acc, cur) => ({
                l1: acc.l1 + cur.l1,
                l2: acc.l2 + cur.l2,
                l3: acc.l3 + cur.l3,
                l4: acc.l4 + cur.l4,
                l5: acc.l5 + cur.l5,
                l6: acc.l6 + cur.l6,
                total: acc.total + cur.totalBooks,
              }),
              { l1: 0, l2: 0, l3: 0, l4: 0, l5: 0, l6: 0, total: 0 }
            );
            return (
              <Box key={wing} sx={{ flex: 1 }}>
                <Typography gutterBottom textAlign="center">
                  {wing}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    fontWeight: 'bold',
                    borderBottom: '1px solid #ccc',
                  }}
                >
                  <Box sx={{ width: 120 }}>Center</Box>
                  {['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'Total'].map((h) => (
                    <Box sx={{ width: 60, textAlign: 'center' }} key={h}>
                      {h}
                    </Box>
                  ))}
                </Box>
                {rows.map((c) => (
                  <Box
                    key={c.centerId}
                    sx={{ display: 'flex', borderBottom: '1px solid #eee' }}
                  >
                    <Box sx={{ width: 120 }}>{c.centerName}</Box>
                    {[c.l1, c.l2, c.l3, c.l4, c.l5, c.l6, c.totalBooks].map(
                      (val, idx) => (
                        <Box
                          key={idx}
                          sx={{ width: 60, textAlign: 'center' }}
                        >
                          {val}
                        </Box>
                      )
                    )}
                  </Box>
                ))}
                <Box sx={{ display: 'flex', fontWeight: 'bold', mt: 1 }}>
                  <Box sx={{ width: 120 }}>Total</Box>
                  {[
                    totals.l1,
                    totals.l2,
                    totals.l3,
                    totals.l4,
                    totals.l5,
                    totals.l6,
                    totals.total,
                  ].map((val, idx) => (
                    <Box key={idx} sx={{ width: 60, textAlign: 'center' }}>
                      {val}
                    </Box>
                  ))}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
    );
  };

  const orderedExportColumnKeys = [
    'clusterName',
    'batch',
    'balL1',
    'balL2',
    'balL3',
    'balL4',
    'balL5',
    'balL6',
    'etotal',
    'balikaL1',
    'balikaL2',
    'balikaL3',
    'balikaL4',
    'balikaL5',
    'balikaL6',
    'itotal',
    'total',
    'orderDate',
    'shippedDate',
    'eboxes',
    'iboxes',
    'trackingNumber',
    'receivedClusterDate',
    'verified',
  ];
  const exportHeadersMap: Record<string, string> = {
    clusterName: 'Cluster',
    batch: 'Batch',
    balL1: '(e)L1',
    balL2: '(e)L2',
    balL3: '(e)L3',
    balL4: '(e)L4',
    balL5: '(e)L5',
    balL6: '(e)L6',
    etotal: 'ETotal',
    balikaL1: '(i)L1',
    balikaL2: '(i)L2',
    balikaL3: '(i)L3',
    balikaL4: '(i)L4',
    balikaL5: '(i)L5',
    balikaL6: '(i)L6',
    itotal: 'ITotal',
    total: 'Total Books',
    orderDate: 'Order Date',
    shippedDate: 'Shipped Date',
    eboxes: 'EBoxes',
    iboxes: 'IBoxes',
    trackingNumber: 'Tracking Number',
    receivedClusterDate: 'Received @Cluster',
    verified: 'Verified',
  };
  const handleExportData = (table: MRT_TableInstance<ClusterData>) => {
    const allRows = table.getFilteredRowModel().rows;
    const headers = orderedExportColumnKeys
      .map((key) => exportHeadersMap[key] ?? key)
      .join(',');
    const dataRows = allRows.map(({ original }) =>
      orderedExportColumnKeys
        .map((key) => {
          let val = original[key as keyof typeof original] ?? '';
          if (typeof val === 'string') {
            val = val.replace(/"/g, '""').replace(/\n/g, ' ');
            return `"${val}"`;
          }
          return val;
        })
        .join(',')
    );
    const csvContent = [headers, ...dataRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const now = new Date();
    const timestamp = now
      .toISOString()
      .slice(0, 16)
      .replace('T', ' ')
      .replace(':', '-');
    const filename = `Book_Summary_${timestamp}.csv`;
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleEditRowClick = (row: any) => {
    setSelectedRow(row.original);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedRow(null);
  };

  const handleSaveChanges = async () => {
    if (selectedRow) {
      await updateBookSummaryData(
        selectedRow.yearId,
        selectedRow.calendarYear,
        selectedRow.batch,
        selectedRow.clusterId,
        selectedRow.clusterName,
        selectedRow.clusterAddress!,
        selectedRow.clusterLeadId!,
        selectedRow.clusterLeadName!,
        selectedRow.clusterLeadPhone!,
        selectedRow.vicharanSant!,
        selectedRow.eboxes!,
        selectedRow.iboxes!,
        selectedRow.orderDate!,
        selectedRow.shippedDate!,
        selectedRow.trackingNumber!,
        selectedRow.receivedClusterDate!,
        selectedRow.verified!
      );
      // Find the row based on the unique combination of cluster, center, and batch
      const updatedRows = rows.map((row) =>
        row.clusterName === selectedRow.clusterName &&
        row.batch === selectedRow.batch
          ? { ...row, ...selectedRow }
          : row
      );
      setRows(updatedRows);
    }
    handleCloseModal();
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        //const data = BookSummaryData; // Mock data
        const data = await fetchBookSummaryData();
        const processedRows: ClusterData[] = data.map((item, index) => {
          const balTotal = item.centerSummary
            .filter((c) => c.bkWing === 'Bal')
            .reduce((sum, c) => sum + c.totalBooks, 0);
          const balikaTotal = item.centerSummary
            .filter((c) => c.bkWing === 'Balika')
            .reduce((sum, c) => sum + c.totalBooks, 0);
          const getWingTotals = (wing: 'Bal' | 'Balika') => {
            const wingRows = item.centerSummary.filter(
              (c) => c.bkWing === wing
            );
            return {
              l1: wingRows.reduce((sum, c) => sum + (c.l1 || 0), 0),
              l2: wingRows.reduce((sum, c) => sum + (c.l2 || 0), 0),
              l3: wingRows.reduce((sum, c) => sum + (c.l3 || 0), 0),
              l4: wingRows.reduce((sum, c) => sum + (c.l4 || 0), 0),
              l5: wingRows.reduce((sum, c) => sum + (c.l5 || 0), 0),
              l6: wingRows.reduce((sum, c) => sum + (c.l6 || 0), 0),
              total: wingRows.reduce((sum, c) => sum + (c.totalBooks || 0), 0),
            };
          };
          const bal = getWingTotals('Bal');
          const balika = getWingTotals('Balika');
          return {
            ...item,
            id: index,
            etotal: balTotal,
            itotal: balikaTotal,
            total: balTotal + balikaTotal,
            verified: item.verified,
            balL1: bal.l1,
            balL2: bal.l2,
            balL3: bal.l3,
            balL4: bal.l4,
            balL5: bal.l5,
            balL6: bal.l6,
            balikaL1: balika.l1,
            balikaL2: balika.l2,
            balikaL3: balika.l3,
            balikaL4: balika.l4,
            balikaL5: balika.l5,
            balikaL6: balika.l6,
          };
        });
        setRows(processedRows);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching book summary:', error);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <>
      <Title titleHeader="Book Summary" />
      <GcPageContainer>
        <GcTable
          columns={columns}
          data={rows}
          loading={loading}
          maxHeight="53vh"
          renderDetailPanel={renderDetailPanel}
          toolbarActions={(table) => (
            <GcTooltip title="Export">
              <IconButton onClick={() => handleExportData(table)}>
                <FileDownloadIcon />
              </IconButton>
            </GcTooltip>
          )}
          tableOptions={{
            enableColumnResizing: true,
            columnResizeMode: 'onChange',
            initialState: {
              columnPinning: { left: ['actions'] },
            },
            onEditingRowSave: async ({ values, row }) => {
              const updatedRows = [...rows];
              updatedRows[row.index] = { ...rows[row.index], ...values } as ClusterData;
              setRows(updatedRows);
            },
          }}
        />
      </GcPageContainer>
      <Dialog
          open={openModal}
          onClose={handleCloseModal}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Update Summary</DialogTitle>
          <DialogContent>
            {selectedRow && (
              <>
                <Box display="flex" flexDirection="column" gap={2}>
                  <TextField
                    margin="dense"
                    label="Cluster / Batch"
                    value={`${selectedRow.clusterName} / ${selectedRow.batch}`}
                    fullWidth
                    disabled
                    variant="outlined"
                  />
                  <TextField
                    label="Total Books"
                    value={`${selectedRow.total} / Bal - ${selectedRow.etotal} / Balika - ${selectedRow.itotal}`}
                    disabled
                    fullWidth
                    variant="outlined"
                  />{' '}
                  <Box
                    sx={{
                      display: 'flex',
                      gap: 2,
                      flexDirection: { xs: 'column', sm: 'row' },
                    }}
                  >
                    <UpdateDateField
                      label="Order Date"
                      value={selectedRow.orderDate}
                      onChange={(val) =>
                        setSelectedRow({ ...selectedRow, orderDate: val })
                      }
                      disabled={!!selectedRow.trackingNumber}
                    />
                    <UpdateDateField
                      label="Shipped Date"
                      value={selectedRow.shippedDate}
                      onChange={(val) =>
                        setSelectedRow({ ...selectedRow, shippedDate: val })
                      }
                      disabled={!!selectedRow.trackingNumber}
                    />
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      gap: 2,
                      flexDirection: { xs: 'column', sm: 'row' },
                    }}
                  >
                    <TextField
                      label="Bal Boxes"
                      type="number"
                      value={selectedRow.eboxes || ''}
                      onChange={(e) =>
                        setSelectedRow({
                          ...selectedRow,
                          eboxes: Number(e.target.value),
                        })
                      }
                      disabled={!!selectedRow.trackingNumber}
                      fullWidth
                      variant="outlined"
                    />
                    <TextField
                      label="Balika Boxes"
                      type="number"
                      value={selectedRow.iboxes || ''}
                      onChange={(e) =>
                        setSelectedRow({
                          ...selectedRow,
                          iboxes: Number(e.target.value),
                        })
                      }
                      disabled={!!selectedRow.trackingNumber}
                      fullWidth
                      variant="outlined"
                    />
                  </Box>
                  <TextField
                    label="Tracking Number"
                    value={selectedRow.trackingNumber || ''}
                    onChange={(e) =>
                      setSelectedRow({
                        ...selectedRow,
                        trackingNumber: e.target.value,
                      })
                    }
                    fullWidth
                    variant="outlined"
                  />
                  <UpdateDateField
                    label="Shipment Received @Cluster"
                    value={selectedRow.receivedClusterDate}
                    onChange={(val) =>
                      setSelectedRow({
                        ...selectedRow,
                        receivedClusterDate: val,
                      })
                    }
                  />
                  <Box>
                    <Checkbox
                      checked={selectedRow.verified === 'Y'}
                      onChange={(e) =>
                        setSelectedRow({
                          ...selectedRow,
                          verified: e.target.checked ? 'Y' : 'N',
                        })
                      }
                    />
                    Validation Of Book Count
                  </Box>
                </Box>
              </>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseModal}>Cancel</Button>
            <Button
              onClick={handleSaveChanges}
              variant="contained"
              startIcon={<SaveIcon />}
              color="primary"
            >
              Save
            </Button>
          </DialogActions>
        </Dialog>
    </>
  );
};

export default BookSummaryPage;
