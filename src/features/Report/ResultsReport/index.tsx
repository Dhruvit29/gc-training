import { useEffect, useMemo, useState } from 'react';
import { comparisonGridSx, SummaryTable, SummaryTableHeader, SummaryTableRow, ChartTitle } from '../styles';
import Title from '../../../common/components/Title';
import {
  FormControlLabel,
  Grid2,
  Radio,
  RadioGroup,
  Typography,
} from '@mui/material';
import GcPageContainer from '../../../common/components/GcPageContainer';
import BarChart from '../../../common/components/Chart/BarChart/BarChart';
import PieChart from '../../../common/components/Chart/PieChart/PieChart';
import {
  GradingReportData,
  GradingReportTableRow,
  PieChartData,
} from '../../../common/types/types';
import { useSelector } from 'react-redux';
import { getUserProfile } from '../../../redux/userSlice';
import { MRT_ColumnDef } from 'material-react-table';
import {
  buildAppearedAndPassedChartData,
  getPieChartData,
  transformLineData,
  transformToGradingReportTable,
} from '../Util/GradinReportUtil';
import { fetchGradingReport } from '../../../api/reports/gradingApi';
import { PieTooltipProps } from '@nivo/pie';
import { GcTable } from '../../../common/components/GcTable';
import LineChart from '../../../common/components/Chart/LineChart/LineChart';
import { selectCalendarYears, selectSettingByName } from '../../../redux/appSettingsSlice';

const ResultsReport = () => {
  const userProfile = useSelector(getUserProfile);
  const previousYearSetting = useSelector(selectSettingByName('previous-year'));
  const calendarYears = useSelector(selectCalendarYears);

  const previousYearId = Number(previousYearSetting?.settingsValue);
  const previousYearLabel = calendarYears.find((y) => y.yearId === previousYearId)?.calendarYear ?? '';

  const [rows, setRows] = useState<any[]>([]);
  const [totalRegistered, setTotalRegistered] = useState(0);
  const [totalAppeared, setTotalAppeared] = useState(0);
  const [totalPassed, setTotalPassed] = useState(0);
  const [regionWiseTotal, setRegionWiseTotal] = useState(0);
  const [regionWiseAppeared, setRegionWiseAppeared] = useState(0);
  const [regionWisePassed, setRegionWisePassed] = useState(0);
  const [appearedChartData, setAppearedChartData] = useState<
    Record<string, any>[]
  >([]);
  const [passedChartData, setPassedChartData] = useState<Record<string, any>[]>(
    []
  );
  const [pieDataBalika, setPieDataBalika] = useState<PieChartData[]>([]);
  const [pieDataBal, setPieDataBal] = useState<PieChartData[]>([]);
  const [selectedDept, setSelectedDept] = useState<'Bal' | 'Balika' | 'All'>(
    'All'
  );
  const [lineChartData, setLineChartData] = useState<any[]>([]);
  const [lineYears, setLineYears] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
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

  const customPieChartTooltip = ({ datum }: PieTooltipProps<PieChartData>) => (
    <div
      style={{
        background: 'white',
        padding: '10px 14px',
        border: `2px solid ${datum.color}`,
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        color: '#333',
        fontSize: '14px',
        fontFamily: 'Arial, sans-serif',
        minWidth: '150px',
      }}
    >
      <div style={{ marginBottom: '6px', fontWeight: 600 }}>{datum.label}</div>
      <div>
        <strong>{datum.value}</strong> students
      </div>
    </div>
  );

  const columns = useMemo<MRT_ColumnDef<GradingReportTableRow>[]>(() => {
    const baseColumns: MRT_ColumnDef<GradingReportTableRow>[] = [
      {
        accessorKey: 'centerName',
        header: 'Center',
        maxSize: 40,
        filterVariant: 'multi-select',
      },
      {
        accessorKey: 'regionName',
        header: 'Region',
        maxSize: 40,
        filterVariant: 'multi-select',
      },
      {
        accessorKey: 'invited',
        header: 'Invited',
        maxSize: 40,
        enableColumnFilter: false,
      },
      {
        accessorKey: 'appeared',
        header: 'Appeared',
        maxSize: 40,
        enableColumnFilter: false,
      },
      {
        accessorKey: 'passed',
        header: 'Passed',
        maxSize: 40,
        enableColumnFilter: false,
      },
      {
        accessorKey: 'currentPassedPercent',
        header: 'CY Pass%',
        maxSize: 40,
        enableColumnFilter: false,
        muiTableHeadCellProps: {
          title: 'Current Year Passed Percentage',
        },
      },
      {
        accessorKey: 'lastPassedPercent',
        header: 'LY Pass%',
        maxSize: 40,
        enableColumnFilter: false,
        muiTableHeadCellProps: {
          title: 'Last Year Passed Percentage',
        },
      },
    ];
    const departmentColumn: MRT_ColumnDef<GradingReportTableRow> = {
      accessorKey: 'department',
      header: 'Wing',
      maxSize: 40,
      filterFn: 'equals',
    };
    return allWingAccess ? [departmentColumn, ...baseColumns] : baseColumns;
  }, []);


  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!previousYearId) return;

        const currentYearData: GradingReportData[] =
          await fetchGradingReport(previousYearId);

        const totalStudentsCount = currentYearData.reduce(
          (sum, item) => sum + (item.totalStudents || 0),
          0
        );
        setTotalRegistered(totalStudentsCount);

        const totalAppearedInFinal = currentYearData
          .filter((item) => item.appearedInFinal === 'Y')
          .reduce((sum, item) => sum + (item.totalStudents || 0), 0);
        setTotalAppeared(totalAppearedInFinal);

        const totalPassedOrGracePassed = currentYearData
          .filter(
            (item) =>
              item.appearedInFinal === 'Y' &&
              ['Passed', 'Grace Passed'].includes(item.result)
          )
          .reduce((sum, item) => sum + (item.totalStudents || 0), 0);
        setTotalPassed(totalPassedOrGracePassed);

        const { appearedData, passedData } =
          buildAppearedAndPassedChartData(currentYearData);

        setAppearedChartData(appearedData);
        setPassedChartData(passedData);

        const pieDataBal = getPieChartData(currentYearData, 'Bal');
        setPieDataBal(pieDataBal);
        const pieDataBalika = getPieChartData(currentYearData, 'Balika');
        setPieDataBalika(pieDataBalika);

        const rowData = transformToGradingReportTable(
          currentYearData,
          [],
          userProfile?.role,
          userProfile?.department,
          userProfile?.userCenters
        );
        setRows(rowData);

        const userRegionIds =
          userProfile?.userRegions?.map((r) => r.regionId) || [];
        const filteredRegionWiseData = currentYearData.filter(
          (item) =>
            item.department === userProfile?.department &&
            userRegionIds.includes(item.region?.regionId)
        );
        const totalRegistered = filteredRegionWiseData.reduce(
          (sum, item) => sum + (item.totalStudents || 0),
          0
        );
        setRegionWiseTotal(totalRegistered);
        const totalAppeared = filteredRegionWiseData
          .filter((item) => item.appearedInFinal === 'Y')
          .reduce((sum, item) => sum + (item.totalStudents || 0), 0);
        setRegionWiseAppeared(totalAppeared);
        const totalPassed = filteredRegionWiseData
          .filter(
            (item) =>
              item.appearedInFinal === 'Y' &&
              ['Passed', 'Grace Passed'].includes(item.result)
          )
          .reduce((sum, item) => sum + (item.totalStudents || 0), 0);
        setRegionWisePassed(totalPassed);

        const { series, years } = transformLineData(
          currentYearData,
          [],
          selectedDept,
          previousYearLabel,
          ''
        );
        setLineChartData(series);
        setLineYears(years);
      } catch (error) {
        console.error('Error fetching grading data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedDept, previousYearId]);

  return (
    <>
      {loading ? (
        <Typography variant="h6" align="center">
          Loading...
        </Typography>
      ) : (
        <>
          <Title titleHeader={`Results Report ${previousYearLabel}`} />
          <GcPageContainer sx={{ height: '73vh', p: '10px' }}>
            <Grid2 container spacing={2}>
              {[
                {
                  title: 'Total Registered',
                  value: totalRegistered,
                },
                {
                  title: 'Appeared in Final Exam',
                  value: `${totalAppeared} (${totalRegistered > 0 ? ((totalAppeared / totalRegistered) * 100).toFixed(1) : '0'}%)`,
                },
                {
                  title: 'Total Student Passed',
                  value: `${totalPassed} (${totalAppeared > 0 ? ((totalPassed / totalAppeared) * 100).toFixed(1) : '0'}%)`,
                },
              ].map(({ title, value }, index) => {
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
                          <SummaryTableRow>{value}</SummaryTableRow>
                        </tr>
                      </tbody>
                    </SummaryTable>
                  </Grid2>
                );
              })}
              <Grid2 size={{ xs: 12, sm: 6.5 }}>
                <Grid2 container size={{ xs: 12 }}>
                  <Grid2 size={{ xs: 12 }}>
                    {appearedChartData.length > 0 && (
                      <>
                        <ChartTitle>
                          Region wise appeared student
                        </ChartTitle>
                        <div style={{ height: '50vh', width: '100%' }}>
                          <BarChart
                            chartData={appearedChartData}
                            customKeys={['Bal', 'Balika']}
                            customIndexBy="region"
                            customBottomLegend="Region"
                            customLeftLegend="Appeared%"
                            regionAbbreviations={regionAbbreviations}
                            colorMap={colorMap}
                            groupMode="grouped"
                            onBarClick={undefined}
                            label={({ id, indexValue, data }) => {
                              const regionData = data.find(
                                (d) => d.region === indexValue
                              );
                              const meta = regionData?.[`${id}Meta`];
                              const total = meta?.total ?? 0;
                              const appeared = meta?.appeared ?? 0;

                              const percent =
                                total > 0
                                  ? ((appeared / total) * 100).toFixed(1)
                                  : '0';
                              return `${percent}%`;
                            }}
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
                              const meta = row?.[`${id}Meta`];
                              const appeared = meta?.appeared ?? 0;
                              const total = meta?.total ?? 0;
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
                                      fontWeight: 600,
                                      marginBottom: '6px',
                                    }}
                                  >
                                    {id} in{' '}
                                    <span style={{ color: '#555' }}>
                                      {indexValue}
                                    </span>
                                  </div>
                                  <div>Appeared: {appeared}</div>
                                  <div>Total: {total}</div>
                                </div>
                              );
                            }}
                          />
                        </div>
                      </>
                    )}
                  </Grid2>
                  <Grid2 size={{ xs: 12 }}>
                    {passedChartData.length > 0 && (
                      <>
                        <ChartTitle>
                          Region wise passed student
                        </ChartTitle>
                        <div style={{ height: '50vh', width: '100%' }}>
                          <BarChart
                            chartData={passedChartData}
                            customKeys={['Bal', 'Balika']}
                            customIndexBy="region"
                            customBottomLegend="Region"
                            customLeftLegend="Passed%"
                            regionAbbreviations={regionAbbreviations}
                            colorMap={colorMap}
                            groupMode="grouped"
                            onBarClick={undefined}
                            label={({ id, indexValue, value, data }) => {
                              const regionData = data.find(
                                (d) => d.region === indexValue
                              );
                              const meta = regionData?.[`${id}Meta`];
                              const appeared = meta?.appeared ?? 0;
                              const passed = meta?.passed ?? 0;
                              const percent =
                                appeared > 0
                                  ? ((passed / appeared) * 100).toFixed(1)
                                  : '0';
                              return `${percent}%`;
                            }}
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
                              const meta = row?.[`${id}Meta`];
                              const appeared = meta?.appeared ?? 0;
                              const passed = meta?.passed ?? 0;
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
                                      fontWeight: 600,
                                      marginBottom: '6px',
                                    }}
                                  >
                                    {id} in{' '}
                                    <span style={{ color: '#555' }}>
                                      {indexValue}
                                    </span>
                                  </div>
                                  <div>Passed: {passed}</div>
                                  <div>Appeared: {appeared}</div>
                                </div>
                              );
                            }}
                          />
                        </div>
                      </>
                    )}
                  </Grid2>
                </Grid2>
              </Grid2>
              <Grid2 size={{ xs: 12, sm: 5.5 }}>
                {!['it-admin', 'Pujya-Santo'].includes(userProfile?.role) && (
                  <>
                    <ChartTitle></ChartTitle>
                    <Grid2 container spacing={2} size={{ xs: 12 }}>
                      {[
                        {
                          title: 'Total Registered',
                          value: regionWiseTotal,
                        },
                        {
                          title: 'Total Appeared',
                          value: `${regionWiseAppeared} (${regionWiseTotal > 0 ? ((regionWiseAppeared / regionWiseTotal) * 100).toFixed(1) : '0'}%)`,
                        },
                        {
                          title: 'Total Passed',
                          value: `${regionWisePassed} (${regionWiseAppeared > 0 ? ((regionWisePassed / regionWiseAppeared) * 100).toFixed(1) : '0'}%)`,
                        },
                      ].map(({ title, value }, index) => {
                        return (
                          <Grid2
                            key={index}
                            size={{ xs: 4 }}
                            sx={comparisonGridSx}
                          >
                            <SummaryTable>
                              <thead>
                                <tr>
                                  <SummaryTableHeader>
                                    {title}
                                  </SummaryTableHeader>
                                </tr>
                              </thead>
                              <tbody>
                                <tr>
                                  <SummaryTableRow>{value}</SummaryTableRow>
                                </tr>
                              </tbody>
                            </SummaryTable>
                          </Grid2>
                        );
                      })}
                    </Grid2>
                  </>
                )}
                <Grid2 size={{ xs: 12 }}>
                  <ChartTitle
                    style={{
                      marginBottom: '1rem',
                      ...(!['it-admin', 'Pujya-Santo'].includes(
                        userProfile?.role
                      )
                        ? { border: 'none' }
                        : {}),
                    }}
                  >
                    {allWingAccess
                      ? 'Passed percentage by center'
                      : `${userProfile?.department} passed percentage by center`}
                  </ChartTitle>
                  <GcTable
                    columns={columns}
                    data={rows}
                    loading={loading}
                    enablePagination={false}
                    maxHeight="48vh"
                    tableOptions={{
                      columnResizeMode: 'onEnd',
                      enableColumnResizing: false,
                      renderBottomToolbar: false,
                      initialState: {
                        showColumnFilters: false,
                        columnVisibility: { regionName: false },
                      },
                      muiTableFooterCellProps: {
                        sx: { fontWeight: 'bold', fontSize: '0.85rem', color: 'text.primary', bgcolor: 'grey.300' },
                      },
                    }}
                  />
                </Grid2>
                {/* <ChartTitle
                  style={{ marginTop: '2rem', marginBottom: '1rem' }}
                >
                  History
                </ChartTitle>
                <div style={{ height: '50vh', width: '100%' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                      marginBottom: 16,
                    }}
                  >
                    <RadioGroup
                      row
                      value={selectedDept}
                      onChange={(e) => setSelectedDept(e.target.value as any)}
                    >
                      <FormControlLabel
                        value="Bal"
                        control={<Radio />}
                        label="Bal"
                      />
                      <FormControlLabel
                        value="Balika"
                        control={<Radio />}
                        label="Balika"
                      />
                      <FormControlLabel
                        value="All"
                        control={<Radio />}
                        label="All"
                      />
                    </RadioGroup>
                  </div>
                  <LineChart data={lineChartData} years={lineYears} />
                </div> */}
                <br />
                <Grid2 size={{ xs: 12 }}>
                  <Grid2 container style={{ height: '60vh' }}>
                    <Grid2 size={{ xs: 12, md: 6 }}>
                      <ChartTitle>
                        Bal result
                      </ChartTitle>
                      <PieChart
                        chartData={pieDataBal}
                        abbreviationMap={undefined}
                        filterKey="region"
                        onSliceClick={undefined}
                        arcLabel={(datum) => {
                          const total = pieDataBal.reduce(
                            (sum, d) => sum + d.value,
                            0
                          );
                          const percent =
                            total > 0
                              ? ((datum.value / total) * 100).toFixed(1)
                              : '0';
                          return `${percent}%`;
                        }}
                        tooltip={customPieChartTooltip}
                        colors={{
                          Passed: '#b2d649',
                          Failed: '#F5704A',
                          Gracepassed: '#347928',
                        }}
                      />
                    </Grid2>

                    <Grid2 size={{ xs: 12, md: 6 }}>
                      <ChartTitle>
                        Balika result
                      </ChartTitle>
                      <PieChart
                        chartData={pieDataBalika}
                        abbreviationMap={regionAbbreviations}
                        filterKey="region"
                        onSliceClick={undefined}
                        arcLabel={(datum) => {
                          const total = pieDataBal.reduce(
                            (sum, d) => sum + d.value,
                            0
                          );
                          const percent =
                            total > 0
                              ? ((datum.value / total) * 100).toFixed(1)
                              : '0';
                          return `${percent}%`;
                        }}
                        tooltip={customPieChartTooltip}
                        colors={{
                          Passed: '#b2d649',
                          Failed: '#F5704A',
                          Gracepassed: '#347928',
                        }}
                      />
                    </Grid2>
                  </Grid2>
                </Grid2>
              </Grid2>
            </Grid2>
          </GcPageContainer>
        </>
      )}
    </>
  );
};
export default ResultsReport;