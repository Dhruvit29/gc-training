import { useEffect, useState, useMemo } from 'react';

import { IconButton, Box, Checkbox } from '@mui/material';

import { FileDownload as FileDownloadIcon } from '@mui/icons-material';

import Title from '../../../common/components/Title';
import GcPageContainer from '../../../common/components/GcPageContainer';
import { BookSummary, Karyakar } from '../../../common/types/types';
import { MRT_ColumnDef } from 'material-react-table';
import GcTooltip from '../../../common/components/Tooltip';
import { useSelector } from 'react-redux';
import { getUserProfile } from '../../../redux/userSlice';
import { getKaryakars } from '../../../api/karykar/karyakar';
import { GcTable, exportToCsv } from '../../../common/components/GcTable';

const TGDistributionPage = () => {
  const [rows, setRows] = useState<any[]>([]);
  const userProfile = useSelector(getUserProfile);

  const [loading, setLoading] = useState(true);

  const columns = useMemo<MRT_ColumnDef<Karyakar>[]>(
    () => [
      {
        accessorKey: 'bkId',
        header: 'BK ID',
        size: 100,
        enableEditing: false,
      },
      {
        accessorKey: 'displayName',
        header: 'Name',
        size: 200,
        enableEditing: false,
      },
      {
        accessorKey: 'centerName',
        header: 'Center',
        size: 150,
        enableEditing: false,
      },
      {
        accessorKey: 'regionName',
        header: 'Region',
        size: 150,
        enableEditing: false,
      },

      {
        accessorKey: 'jobTitle',
        header: 'Seva Title',
        size: 200,
        enableEditing: false,
      },
      {
        accessorKey: 'tgdistibuted',
        header: 'TG Distributed',
        size: 100,
        enableEditing: false,
        Cell: ({ cell, row }) => {
          const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
            const newValue = event.target.checked;
            setRows((prevRows) =>
              prevRows.map((r) =>
                r.bkId === row.original.bkId
                  ? {
                      ...r,
                      tgdistibuted: newValue ? 'Y' : 'N',
                      tgDistributedDate: newValue
                        ? new Date().toISOString()
                        : null,
                      tgDistributedBy: newValue ? userProfile?.mail : null,
                    }
                  : r
              )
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
        accessorKey: 'tgDistributedBy',
        header: 'Distributed By',
        size: 150,
        enableEditing: false,
      },
      {
        accessorKey: 'tgDistributedDate',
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
    const fetchData = async () => {
      try {
        const data = await getKaryakars();
        setRows(data);
      } catch (error) {
        console.error('Error fetching karyakars:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);
  return (
    <>
      <Title titleHeader="TG Distribution" />
      <GcPageContainer>
        <GcTable
          columns={columns}
          data={rows}
          loading={loading}
          maxHeight="53vh"
          toolbarActions={(table) => (
            <GcTooltip title="Export">
              <IconButton onClick={() => exportToCsv(table.getFilteredRowModel().rows, columns, 'TG_Distribution')}>
                <FileDownloadIcon />
              </IconButton>
            </GcTooltip>
          )}
          tableOptions={{
            enableColumnResizing: true,
            columnResizeMode: 'onChange',
            editDisplayMode: 'cell',
            enableEditing: true,
          }}
        />
      </GcPageContainer>
    </>
  );
};

export default TGDistributionPage;
