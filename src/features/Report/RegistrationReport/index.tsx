import Title from '../../../common/components/Title';
import GcPageContainer from '../../../common/components/GcPageContainer';
import { Box, Grid2, IconButton, Typography } from '@mui/material';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { comparisonGridSx, SummaryTable, SummaryTableHeader, SummaryTableRow, ChartTitle } from '../styles';
import { useEffect, useState, useMemo } from 'react';
import { fetchRegistrationReport } from '../../../api/reports/registrationApi';
import {
  PieChartData,
  RegistrationByPhaseTableRow,
  RegistrationReportData,
  RegistrationReportTableRow,
} from '../../../common/types/types';
import BarChart from '../../../common/components/Chart/BarChart/BarChart';
import PieChart from '../../../common/components/Chart/PieChart/PieChart';
import { MRT_ColumnDef, MRT_ColumnFiltersState } from 'material-react-table';
import GcTooltip from '../../../common/components/Tooltip';
import { useSelector } from 'react-redux';
import { getUserProfile } from '../../../redux/userSlice';
import { GcTable } from '../../../common/components/GcTable';
import { selectCalendarYears, selectSettingByName } from '../../../redux/appSettingsSlice';
import {
  buildBarChartData,
  getPieChartData,
  getTotal,
  summarizeByRegion,
  transformToRegistrationTable,
} from '../Util/RegistrationReportUtil';

const RegistrationReport = () => {
  const userProfile = useSelector(getUserProfile);
  const nextYearSetting = useSelector(selectSettingByName('next-year'));
  const currentYearSetting = useSelector(selectSettingByName('current-year'));
  const calendarYears = useSelector(selectCalendarYears);

  const nextYearId = Number(nextYearSetting?.settingsValue);
  const currentYearId = Number(currentYearSetting?.settingsValue);
  const nextYearLabel = calendarYears.find((y) => y.yearId === nextYearId)?.calendarYear ?? '';
  const currentYearLabel = calendarYears.find((y) => y.yearId === currentYearId)?.calendarYear ?? '';

  const [rows, setRows] = useState<any[]>([]);
  const [phaseRows, setPhaseRows] = useState<any[]>([]);
  const [currentTotal, setCurrentTotal] = useState(0);
  const [lastYearTotal, setLastYearTotal] = useState(0);
  const [barChartData, setBarChartData] = useState<Record<string, any>[]>([]);
  const [pieDataBal, setPieDataBal] = useState<PieChartData[]>([]);
  const [pieDataBalika, setPieDataBalika] = useState<PieChartData[]>([]);
  const [reportData, setReportData] = useState<RegistrationReportData[]>([]);
  const [loading, setLoading] = useState(true);
  const [columnFilters, setColumnFilters] = useState<MRT_ColumnFiltersState>([]);

  const regionAbbreviations = {
    Canada: 'CA',
    MidWest: 'MW',
    NorthEast: 'NE',
    SouthEast: 'SE',
    SouthWest: 'SW',
    West: 'WE',
  };
  const colorMap = {
    Bal: '#00b7cc',
    Balika: '#ffd0cc',
  };
  const allWingAccess =
    userProfile?.role === 'it-admin' ||
    userProfile?.role === 'rgc' ||
    userProfile?.role === 'Pujya-Santo';

  const handleChartClick = (region: string, department: string) => {
    const isSameFilter =
      columnFilters.some(
        (filter) => filter.id === 'department' && filter.value === department
      ) &&
      columnFilters.some(
        (filter) => filter.id === 'region' && filter.value === region
      );
    if (isSameFilter) {
      setColumnFilters([]);
      return;
    }
    const regionRows = reportData.filter(
      (d) => d.region?.regionName === region && d.department === department
    );
    const centerNames = [
      ...new Set(regionRows.map((d) => d.center?.centerName || 'Unknown')),
    ];
    setColumnFilters([
      { id: 'department', value: department },
      { id: 'region', value: region },
      { id: 'centerName', value: centerNames },
    ]);
  };

  const handleExportData = () => {
    const exportableColumns = columns.filter((col) => !!col.accessorKey);
    const headers = exportableColumns.map((col) => col.header).join(',');
    const dataRows = rows.map((row) =>
      exportableColumns
        .map((col) => {
          const val = row[col.accessorKey as keyof typeof row];
          let safeVal = val ?? '';
          if (typeof safeVal === 'string') {
            safeVal = safeVal.replace(/"/g, '""').replace(/\n/g, ' ');
            return `"${safeVal}"`;
          }
          return safeVal;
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
    const filename = `Registration_Report_${timestamp}.csv`;
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const registrationTypeColumns = [
    { key: 'newRegistrations', label: 'New Registrations' },
    { key: 'existingRegistrations', label: 'Existing Registrations' },
    { key: 'total', label: 'Total' },
  ];

  const columns = useMemo<MRT_ColumnDef<RegistrationReportTableRow>[]>(() => {
    const baseColumns: MRT_ColumnDef<RegistrationReportTableRow>[] = [
      {
        accessorKey: 'centerName',
        header: 'Center',
        size: 30,
        maxSize: 40,
        filterVariant: 'multi-select',
      },
      {
        accessorKey: 'invited',
        header: 'Invited',
        maxSize: 40,
        enableColumnFilter: false,
        muiTableBodyCellProps: {
          align: 'center',
        },
      },
      {
        accessorKey: 'registered',
        header: 'Reg. ',
        maxSize: 40,
        enableColumnFilter: false,
        muiTableHeadCellProps: {
          title: 'Registered',
        },
        muiTableBodyCellProps: {
          align: 'center',
        },
      },
      {
        accessorKey: 'pendingLiability',
        header: 'P. LF',
        maxSize: 40,
        enableColumnFilter: false,
        muiTableHeadCellProps: {
          title: 'Pending Liability Form',
        },
        muiTableBodyCellProps: {
          align: 'center',
        },
      },
      {
        accessorKey: 'total',
        header: 'Total',
        maxSize: 40,
        enableColumnFilter: false,
        muiTableBodyCellProps: ({ row }) => {
          const total = row.original.total;
          const lastYear = row.original.lastYear;
          let backgroundColor = '';
          if (total === 0 && lastYear === 0) {
            backgroundColor = '#F8ED62';
          } else {
            backgroundColor = total < lastYear ? '#F5704A' : '#b2d649';
          }
          return {
            style: {
              backgroundColor,
              color: '#000',
              fontWeight: 'bold',
              borderRadius: 5,
              textAlign: 'center',
            },
          };
        },
      },
      {
        accessorKey: 'lastYear',
        header: 'Last Year',
        maxSize: 40,
        enableColumnFilter: false,
        muiTableBodyCellProps: {
          align: 'center',
        },
      },
      {
        accessorKey: 'comparisonPercent',
        header: '% Change',
        maxSize: 40,
        enableColumnFilter: false,
        muiTableBodyCellProps: {
          align: 'center',
        },
      },
    ];

    const departmentColumn: MRT_ColumnDef<RegistrationReportTableRow> = {
      accessorKey: 'department',
      header: 'Wing',
      maxSize: 40,
      filterFn: 'equals',
    };

    return allWingAccess ? [departmentColumn, ...baseColumns] : baseColumns;
  }, []);

  const registrationDetailPanel = ({ row }: { row: any }) => (
    <Box sx={{ width: '80%', overflowX: 'auto' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
        {registrationTypeColumns.map(({ key, label }) => (
          <Box key={key} sx={{ flex: 1, textAlign: 'center' }}>
            <Typography variant="body2" color="textSecondary">
              {label}
            </Typography>
            <Typography variant="body1">{row.original[key]}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );

  const phaseColumns = useMemo<MRT_ColumnDef<RegistrationByPhaseTableRow>[]>(
    () => [
      {
        accessorKey: 'regionName',
        header: 'Region',
        maxSize: 40,
        filterVariant: 'multi-select',
      },
      {
        accessorKey: 'phase1',
        header: 'Phase 1',
        maxSize: 30,
        enableColumnFilter: false,
      },
      {
        accessorKey: 'phase2',
        header: 'Phase 2',
        maxSize: 30,
        enableColumnFilter: false,
      },
      {
        accessorKey: 'phase3',
        header: 'Phase 3',
        maxSize: 30,
        enableColumnFilter: false,
      },
      {
        accessorKey: 'total',
        header: 'Total',
        maxSize: 30,
        enableColumnFilter: false,
      },
      {
        accessorKey: 'lastYearTotal',
        header: 'Last Year',
        maxSize: 30,
        enableColumnFilter: false,
      },
    ],
    []
  );

  const phaseDetailPanel = ({ row }: { row: any }) => {
    const summary = phaseRows.find(
      (item) => item.regionName === row.original.regionName
    );
    if (!summary) return null;
    const phaseSummaryRows = [
      {
        phase: 'Phase-1 (05 May - 15 June)',
        newRegistrations: summary.phase1New,
        existingRegistrations: summary.phase1Existing,
        total: summary.phase1,
      },
      {
        phase: 'Phase-2 (16 June - 20 July)',
        newRegistrations: summary.phase2New,
        existingRegistrations: summary.phase2Existing,
        total: summary.phase2,
      },
      {
        phase: 'Phase-3 (21 July - 23 Aug)',
        newRegistrations: summary.phase3New,
        existingRegistrations: summary.phase3Existing,
        total: summary.phase3,
      },
      {
        phase: 'Total',
        newRegistrations: summary.totalNew,
        existingRegistrations: summary.totalExisting,
        total: summary.total,
      },
    ];

    return (
      <Box sx={{ width: '100%', overflowX: 'auto' }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 1,
            mb: 1,
            borderBottom: '2px solid #ccc',
            pb: 1,
            fontWeight: 'bold',
          }}
        >
          <Box sx={{ flex: 2, textAlign: 'center' }}>
            <Typography variant="body2">Phase</Typography>
          </Box>
          {registrationTypeColumns.map(({ label, key }) => (
            <Box key={key} sx={{ flex: 1, textAlign: 'center' }}>
              <Typography variant="body2">{label}</Typography>
            </Box>
          ))}
        </Box>
        {phaseSummaryRows.map((phaseRow) => (
          <Box
            key={phaseRow.phase}
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 1,
              mb: 1,
              borderBottom: '1px solid #eee',
            }}
          >
            <Box sx={{ flex: 2, textAlign: 'center' }}>
              <Typography variant="body2">{phaseRow.phase}</Typography>
            </Box>
            {registrationTypeColumns.map(({ key }) => (
              <Box key={key} sx={{ flex: 1, textAlign: 'center' }}>
                <Typography variant="body2">{phaseRow[key]}</Typography>
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    );
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!nextYearId || !currentYearId) return;

        const currentYearData: RegistrationReportData[] =
          await fetchRegistrationReport(nextYearId);
        const lastYearData: RegistrationReportData[] =
          await fetchRegistrationReport(currentYearId);
        setReportData(currentYearData);

        const tableData = transformToRegistrationTable(
          currentYearData,
          lastYearData,
          userProfile?.role,
          userProfile?.department,
          userProfile?.userCenters
        );
        setRows(tableData);

        const phaseData = summarizeByRegion(currentYearData, lastYearData);
        setPhaseRows(phaseData);

        const cTotal = getTotal(currentYearData);
        setCurrentTotal(cTotal);

        const lTotal = getTotal(lastYearData);
        setLastYearTotal(lTotal);

        const barData = buildBarChartData(currentYearData);
        setBarChartData(barData);

        setPieDataBal(getPieChartData(currentYearData, 'Bal'));
        setPieDataBalika(getPieChartData(currentYearData, 'Balika'));
      } catch (error) {
        console.error('Error fetching registrations report:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [nextYearId, currentYearId]);
  return (
    <>
      {loading ? (
        <Typography variant="h6" align="center">
          Loading...
        </Typography>
      ) : (
        <>
          <Title titleHeader={`Registration Report ${nextYearLabel}`} />
          <GcPageContainer sx={{ height: '73vh', p: '10px' }}>
            <Grid2 container spacing={2}>
              <Grid2 size={{ xs: 12, sm: 6.5 }}>
                <Grid2 container size={{ xs: 12 }}>
                  {[
                    {
                      title: `${nextYearLabel} Registered`,
                      value: currentTotal,
                      isCurrent: true,
                    },
                    {
                      title: '% Change',
                      value:
                        lastYearTotal > 0
                          ? ((currentTotal / lastYearTotal) * 100).toFixed(1) +
                            '%'
                          : 'N/A',
                      isCurrent: false,
                      diff:
                        lastYearTotal > 0 ? currentTotal - lastYearTotal : null,
                    },
                    {
                      title: `${currentYearLabel} Registered`,
                      value: lastYearTotal,
                      isCurrent: false,
                    },
                  ].map(({ title, value, isCurrent, diff }, index) => {
                    const isHigher = currentTotal >= lastYearTotal;
                    const style = isCurrent
                      ? {
                          backgroundColor: isHigher ? '#b2d649' : '#F5704A',
                          fontWeight: 'bold',
                          borderBottomLeftRadius: 16,
                          borderBottomRightRadius: 16,
                          border: '2px solid #ccc',
                        }
                      : {};

                    const diffDisplay =
                      diff !== undefined && diff !== null
                        ? ` (${diff > 0 ? '+' : ''}${diff})`
                        : '';

                    const diffColor =
                      diff !== undefined && diff !== null
                        ? {
                            color: diff >= 0 ? '#5a7702' : '#F5704A',
                            marginLeft: '4px',
                            fontWeight: 'bold',
                          }
                        : {};
                    return (
                      <Grid2
                        key={index}
                        size={{ xs: 4 }}
                        sx={comparisonGridSx}
                      >
                        <SummaryTable>
                          <thead>
                            <tr>
                              <SummaryTableHeader>{title}</SummaryTableHeader>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <SummaryTableRow style={style}>
                                {value}
                                {diffDisplay && (
                                  <span style={diffColor}>{diffDisplay}</span>
                                )}
                              </SummaryTableRow>
                            </tr>
                          </tbody>
                        </SummaryTable>
                      </Grid2>
                    );
                  })}

                  <Grid2 size={{ xs: 12 }}>
                    {barChartData.length > 0 && (
                      <>
                        <ChartTitle>
                          Registration by region and department
                        </ChartTitle>
                        <div style={{ height: '50vh', width: '100%' }}>
                          <BarChart
                            chartData={barChartData}
                            customKeys={['Bal', 'Balika']}
                            customIndexBy="region"
                            customBottomLegend="Region"
                            customLeftLegend="Registartions"
                            regionAbbreviations={regionAbbreviations}
                            colorMap={colorMap}
                            groupMode="grouped"
                            onBarClick={
                              userProfile?.role === 'it-admin'
                                ? handleChartClick
                                : undefined
                            }
                            label={({ value }) => `${value}`}
                            tooltip={({
                              id,
                              value,
                              indexValue,
                              data,
                              color,
                            }) => {
                              const row = data.find(
                                (d) => d.region === indexValue
                              );
                              const total = ['Bal', 'Balika'].reduce(
                                (sum, key) => sum + (row?.[key] || 0),
                                0
                              );
                              const percent =
                                total > 0
                                  ? (((value as number) / total) * 100).toFixed(
                                      1
                                    )
                                  : '0';
                              return (
                                <div
                                  style={{
                                    background: 'white',
                                    padding: '10px 14px',
                                    border: `2px solid ${color}`,
                                    borderRadius: '8px',
                                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                                    color: '#333',
                                    fontSize: '14px',
                                    minWidth: '200px',
                                    fontFamily: 'Arial, sans-serif',
                                  }}
                                >
                                  <div
                                    style={{
                                      marginBottom: '6px',
                                      fontWeight: 600,
                                    }}
                                  >
                                    {id} in{' '}
                                    <span style={{ color: '#555' }}>
                                      {indexValue}
                                    </span>
                                  </div>
                                  <div>
                                    <strong>{value}</strong> registrations (
                                    {percent}%)
                                  </div>
                                </div>
                              );
                            }}
                          />
                        </div>
                      </>
                    )}
                  </Grid2>
                  <Grid2 size={{ xs: 12 }}>
                    <Grid2 container style={{ height: '60vh' }}>
                      <Grid2 size={{ xs: 12, md: 6 }}>
                        <ChartTitle>
                          Bal registration by region
                        </ChartTitle>
                        <PieChart
                          chartData={pieDataBal}
                          abbreviationMap={regionAbbreviations}
                          filterKey="region"
                          onSliceClick={
                            userProfile?.role === 'it-admin'
                              ? (filters) =>
                                  handleChartClick(filters.region, 'Bal')
                              : undefined
                          }
                        />
                      </Grid2>

                      <Grid2 size={{ xs: 12, md: 6 }}>
                        <ChartTitle>
                          Balika registration by region
                        </ChartTitle>
                        <PieChart
                          chartData={pieDataBalika}
                          abbreviationMap={regionAbbreviations}
                          filterKey="region"
                          onSliceClick={
                            userProfile?.role === 'it-admin'
                              ? (filters) =>
                                  handleChartClick(filters.region, 'Balika')
                              : undefined
                          }
                        />
                      </Grid2>
                    </Grid2>
                  </Grid2>
                </Grid2>
              </Grid2>
              <Grid2 size={{ xs: 12, sm: 5.5 }}>
                <Grid2 size={{ xs: 12 }}>
                  <ChartTitle
                    style={{ border: 'none', marginBottom: '1rem' }}
                  >
                    {allWingAccess
                      ? 'Registration by center'
                      : `${userProfile?.department} registration by center`}
                  </ChartTitle>
                  <GcTable
                    columns={columns}
                    data={rows}
                    loading={loading}
                    enablePagination={false}
                    maxHeight="49vh"
                    renderDetailPanel={registrationDetailPanel}
                    toolbarActions={() => (
                      <GcTooltip title="Export">
                        <IconButton onClick={handleExportData}>
                          <FileDownloadIcon />
                        </IconButton>
                      </GcTooltip>
                    )}
                    tableOptions={{
                      columnResizeMode: 'onEnd',
                      enableColumnResizing: false,
                      renderBottomToolbar: false,
                      initialState: { showColumnFilters: false },
                      state: { columnFilters },
                      onColumnFiltersChange: setColumnFilters,
                    }}
                  />
                </Grid2>
                <ChartTitle
                  style={{ marginTop: '2rem', marginBottom: '1rem' }}
                >
                  Phase based registration
                </ChartTitle>
                <Grid2 size={{ xs: 12 }}>
                  <GcTable
                    columns={phaseColumns}
                    data={phaseRows}
                    loading={loading}
                    enablePagination={false}
                    renderDetailPanel={phaseDetailPanel}
                    tableOptions={{
                      columnResizeMode: 'onEnd',
                      enableColumnResizing: false,
                      renderBottomToolbar: false,
                      initialState: { showColumnFilters: false },
                      muiTableContainerProps: {
                        sx: { width: '100%', maxHeight: '53vh', overflowX: 'auto' },
                      },
                      muiTableFooterCellProps: {
                        sx: {
                          fontWeight: 'bold',
                          fontSize: '0.85rem',
                          color: 'text.primary',
                          bgcolor: 'grey.300',
                        },
                      },
                    }}
                  />
                </Grid2>
              </Grid2>
            </Grid2>
          </GcPageContainer>
        </>
      )}
    </>
  );
};

export default RegistrationReport;