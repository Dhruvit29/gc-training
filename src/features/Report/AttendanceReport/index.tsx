import React, { useState, useMemo, useEffect } from 'react';
import {
  Grid2,
  Select,
  MenuItem,
  FormControl,
  Box,
  IconButton,
} from '@mui/material';
import GcPageContainer from '../../../common/components/GcPageContainer';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import Title from '../../../common/components/Title';
import { comparisonGridSx, SummaryTable, SummaryTableHeader, SummaryTableRow, ChartTitle, ChartSubTitle } from '../styles';
import BarChart from '../../../common/components/Chart/BarChart/BarChart';
import PieChart from '../../../common/components/Chart/PieChart/PieChart';
import { PieChartData } from '../../../common/types/types';
import { MRT_ColumnDef, MRT_TableInstance } from 'material-react-table';
import { fetchAttendanceReport } from '../../../api/reports/attendanceApi';
import {
  classMonthMap,
  regionAbbreviations,
} from '../Util/AttendanceReportUtil';
import { useSelector } from 'react-redux';
import { getUserProfile } from '../../../redux/userSlice';
import GcTooltip from '../../../common/components/Tooltip';
import { GcTable } from '../../../common/components/GcTable';

type SelectedGroup = 'Bal' | 'Balika';

const SummaryCard = ({
  title,
  value,
}: {
  title: string;
  value: number | string;
}) => {
  return (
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
  );
};

const regionPieTooltip = ({ datum }: any) => {
  const d = datum.data as any;
  return (
    <div
      style={{
        background: 'white',
        padding: '10px 14px',
        border: `2px solid ${datum.color}`,
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        fontSize: '14px',
        minWidth: '200px',
      }}
    >
      <div style={{ fontWeight: 600 }}>{datum.label}</div>
      <div>Total Registered: {d.totalRegistered}</div>
      <div>Avg Attendance: {d.monthlyAverage}</div>
    </div>
  );
};

const tooltipStyle: React.CSSProperties = {
  background: 'white',
  padding: '10px 14px',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  color: '#333',
  fontSize: '14px',
  fontFamily: 'Arial, sans-serif',
  minWidth: 'auto',
};

const AttendanceReport: React.FC = () => {
  const userProfile = useSelector(getUserProfile);
  const [selectedGroup, setSelectedGroup] = useState<SelectedGroup>('Bal');
  const [barChartData, setBarChartData] = useState<any[]>([]);
  const [pieRegionData, setPieRegionData] = useState<PieChartData[]>([]);
  const [tableData, setTableData] = useState<any[]>([]);
  const [overallData, setOverallData] = useState<any>(null);
  const now = new Date();
  const monthNames = useMemo(
    () => [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
    []
  );
  const currentMonth = monthNames[now.getMonth()];
  const prevMonth = monthNames[(now.getMonth() - 1 + 12) % 12];
  const [registeredCount, setRegisteredCount] = useState(0);
  const [centersCount, setCentersCount] = useState(0);
  const isAdmin = useMemo(() => {
    return ['it-admin', 'Pujya-Santo'].includes(userProfile?.role);
  }, [userProfile]);

  const allowedRegionIds = useMemo<Set<number> | null>(() => {
    if (!userProfile) return null;
    if (isAdmin) {
      return null;
    }
    return new Set<number>(
      (userProfile.userRegions ?? []).map(
        (r: { regionId: number }) => r.regionId
      )
    );
  }, [userProfile]);

  const allowedCenterIds = useMemo<Set<number> | null>(() => {
    if (!userProfile) return null;
    if (isAdmin) return null;
    return new Set<number>(
      (userProfile.userCenters ?? []).map(
        (c: { centerId: number }) => c.centerId
      )
    );
  }, [userProfile, isAdmin]);

  const getCentersAttendanceSummary = (data: any[]) => {
    const centerMap = new Map<string, any>();
    data.forEach((item) => {
      const centerId = item.center.centerId;
      if (!centerMap.has(centerId)) {
        centerMap.set(centerId, {
          region: item.region.regionName,
          centerName: item.center.centerName,
          monthly: {},
        });
      }
      item.classes.forEach((cls: any) => {
        const month = classMonthMap[cls.classNum];
        if (!month) return;
        if (!centerMap.get(centerId).monthly[month]) {
          centerMap.get(centerId).monthly[month] = { zero: 0, nonZero: 0 };
        }
        if (cls.classAttendance > 0) {
          centerMap.get(centerId).monthly[month].nonZero = 1;
        } else if (centerMap.get(centerId).monthly[month].nonZero === 0) {
          centerMap.get(centerId).monthly[month].zero = 1;
        }
      });
    });
    return [...centerMap.values()];
  };

  const buildBarData = (
    centersSummary: any[],
    prevMonth: string,
    currentMonth: string
  ) => {
    const regionMap: Record<string, any> = {};
    centersSummary.forEach((c) => {
      const region = c.region;
      if (!regionMap[region]) regionMap[region] = { region };
      [prevMonth, currentMonth].forEach((m) => {
        const rec = c.monthly[m];
        if (!regionMap[region][m])
          regionMap[region][m] = { zero: 0, nonZero: 0 };
        if (rec?.nonZero) regionMap[region][m].nonZero++;
        else regionMap[region][m].zero++;
      });
    });
    return Object.values(regionMap).map((r: any) => ({
      region: r.region,
      [prevMonth]:
        (r[prevMonth].nonZero /
          (r[prevMonth].zero + r[prevMonth].nonZero || 1)) *
        100,
      [currentMonth]:
        (r[currentMonth].nonZero /
          (r[currentMonth].zero + r[currentMonth].nonZero || 1)) *
        100,
      tooltipData: {
        [prevMonth]: r[prevMonth],
        [currentMonth]: r[currentMonth],
      },
    }));
  };

  const buildTableRows = (
    data: any[],
    months: string[],
    allowedRegionIds: Set<number> | null,
    currentMonth: string
  ) => {
    const centerMap = new Map<number, any>();
    data.forEach((item) => {
      const regionId = item.region.regionId;
      if (allowedRegionIds && !allowedRegionIds.has(regionId)) return;
      const centerId = item.center.centerId;
      if (!centerMap.has(centerId)) {
        centerMap.set(centerId, {
          centerId,
          region: item.region.regionName,
          center: item.center.centerName,
          totalRegistered: 0,
          monthlySum: {},
        });
      }
      const center = centerMap.get(centerId);
      center.totalRegistered += item.totalRegistered ?? 0;
      item.classes.forEach((cls) => {
        const month = classMonthMap[cls.classNum];
        if (!month || !months.includes(month)) return;
        if (!center.monthlySum[month]) center.monthlySum[month] = 0;
        center.monthlySum[month] += Math.min(
          cls.classAttendance ?? 0,
          item.totalRegistered
        );
      });
    });
    return Array.from(centerMap.values()).map((c) => {
      const row: any = {
        centerId: c.centerId,
        region: c.region,
        center: c.center,
        totalCount: c.totalRegistered,
        levels: [],
      };
      months.forEach((m) => {
        const uniqueClasses = Object.entries(classMonthMap).filter(
          ([cls, monthName]) => monthName === m
        ).length;
        row[m] = uniqueClasses
          ? Number((c.monthlySum[m] / uniqueClasses).toFixed(1))
          : 0;
      });
      const levels = data
        .filter((item) => item.center.centerId === c.centerId)
        .map((lvl) => ({
          level: lvl.level,
          classes: [...lvl.classes].reverse(),
        }));
      row.levels = levels.length ? levels : [];
      row.attendancePercent =
        c.totalRegistered > 0
          ? Number(((row[currentMonth] / c.totalRegistered) * 100).toFixed(0))
          : 0;
      return row;
    });
  };

  const getClassCountForMonth = (month: string) =>
    Object.values(classMonthMap).filter((m) => m === month).length;

  const buildRegionAttendancePie = (
    data: any[],
    currentMonth: string
  ): PieChartData[] => {
    const regionMap = new Map<
      string,
      {
        totalAttendance: number;
        totalRegistered: number;
      }
    >();
    const classCount = getClassCountForMonth(currentMonth);
    data.forEach((item) => {
      const region = item.region.regionName;
      if (!regionMap.has(region)) {
        regionMap.set(region, {
          totalAttendance: 0,
          totalRegistered: 0,
        });
      }
      const r = regionMap.get(region)!;
      r.totalRegistered += item.totalRegistered ?? 0;
      item.classes.forEach((cls: any) => {
        const month = classMonthMap[cls.classNum];
        if (month !== currentMonth) return;
        r.totalAttendance += Math.min(
          cls.classAttendance ?? 0,
          item.totalRegistered
        );
      });
    });
    return Array.from(regionMap.entries()).map(([region, r]) => {
      const avgAttendance = classCount > 0 ? r.totalAttendance / classCount : 0;
      const percent =
        r.totalRegistered > 0 ? (avgAttendance / r.totalRegistered) * 100 : 0;
      return {
        id: region,
        label: region,
        value: Number(percent.toFixed(1)),
        totalRegistered: r.totalRegistered,
        monthlyAverage: Number(avgAttendance.toFixed(1)),
        classCount,
      } as PieChartData & {
        totalRegistered: number;
        monthlyAverage: number;
        classCount: number;
      };
    });
  };
  const overallRegionPercent = useMemo(() => {
    const totalAttendance = pieRegionData.reduce(
      (sum: number, d: any) => sum + (d.monthlyAverage ?? 0),
      0
    );
    const totalRegistered = pieRegionData.reduce(
      (sum: number, d: any) => sum + (d.totalRegistered ?? 0),
      0
    );
    return totalRegistered > 0
      ? ((totalAttendance / totalRegistered) * 100).toFixed(1)
      : '0';
  }, [pieRegionData]);

  const prevMonthTotalAttendance = useMemo(() => {
    if (!overallData) return '0.0';
    const total = overallData.reduce(
      (sum, row: any) => sum + (row[prevMonth] ?? 0),
      0
    );
    return total.toFixed(1);
  }, [overallData, prevMonth]);

  const prevMonthActiveCentersCount = useMemo(() => {
    if (!overallData) return 0;
    return overallData.reduce((sum, row: any) => {
      if ((row[prevMonth] ?? 0) > 0) return sum + 1;
      return sum;
    }, 0);
  }, [overallData, prevMonth]);

  const colorMap = useMemo(
    () => ({ [prevMonth]: '#00b7cc', [currentMonth]: '#ff928a' }),
    [prevMonth, currentMonth]
  );

  useEffect(() => {
    if (!userProfile?.department) return;
    const dept = userProfile.department.toLowerCase();
    if (dept === 'bal') {
      setSelectedGroup('Bal');
    } else {
      setSelectedGroup('Balika');
    }
  }, [userProfile]);

  useEffect(() => {
    const fetchData = async () => {
      const apiData = await fetchAttendanceReport();
      const filtered = apiData.filter((item) =>
        selectedGroup === 'Bal'
          ? item.team?.startsWith('e')
          : item.team?.startsWith('i')
      );
      const uniqueCenters = new Set(
        filtered.map((item) => item.center.centerId)
      );
      setCentersCount(uniqueCenters.size);
      let totalRegistered = 0;
      filtered.forEach((item) => {
        totalRegistered += item.totalRegistered ?? 0;
      });
      setRegisteredCount(totalRegistered);
      const centersSummary = getCentersAttendanceSummary(filtered);
      setBarChartData(buildBarData(centersSummary, prevMonth, currentMonth));
      setTableData(
        buildTableRows(filtered, months, allowedRegionIds, currentMonth)
      );
      setOverallData(buildTableRows(filtered, months, null, currentMonth));
      setPieRegionData(buildRegionAttendancePie(filtered, currentMonth));
    };
    fetchData();
  }, [selectedGroup, prevMonth, currentMonth]);

  const getMonthRange = () => {
    const start = 8;
    const current = now.getMonth();
    if (current >= start) {
      return monthNames.slice(start, current + 1).reverse();
    }
    return [
      ...monthNames.slice(start),
      ...monthNames.slice(0, current + 1),
    ].reverse();
  };
  const months = getMonthRange();

  const columns = useMemo<MRT_ColumnDef<any>[]>(
    () => [
      {
        accessorKey: 'region',
        header: 'Region',
        size: 20,
        filterFn: 'equals',
        filterVariant: 'multi-select',
      },
      {
        accessorKey: 'center',
        header: 'Center',
        size: 20,
        filterFn: 'equals',
        filterVariant: 'multi-select',
      },
      {
        accessorKey: 'totalCount',
        header: 'Total',
        size: 20,
      },
      {
        accessorKey: 'attendancePercent',
        header: '%',
        size: 20,
        Cell: ({ cell }) => `${cell.getValue<number>()}%`,
      },
      ...months.map((m) => ({ accessorKey: m, header: m, size: 20 })),
    ],
    [selectedGroup, months]
  );

  const tableDataWithLevels = tableData.map((row) => ({
    ...row,
    levels: row.levels ?? [],
  }));

  const handleExportData = (table: MRT_TableInstance<any>) => {
    const filteredRows = table.getFilteredRowModel().rows;
    const exportableColumns = columns.filter((col) => !!col.accessorKey);
    const headers = exportableColumns.map((col) => col.header).join(',');
    const dataRows = filteredRows.map(({ original: row }) =>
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
    const filename = `Attendance_Report_${timestamp}.csv`;
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const attendanceDetailPanel = ({ row }: { row: any }) => {
    if (allowedCenterIds && !allowedCenterIds.has(Number(row.original.centerId)))
      return null;
    const centerLevels = row.original.levels ?? [];
    if (!centerLevels.length)
      return <div style={{ padding: '1rem' }}>No attendance data</div>;
    const classesByMonth: Record<string, number[]> = {};
    centerLevels.forEach((lvl: any) => {
      lvl.classes.forEach((cls: any) => {
        const month = classMonthMap[cls.classNum];
        if (!months.includes(month)) return;
        if (!classesByMonth[month]) classesByMonth[month] = [];
        classesByMonth[month].push(cls.classNum);
      });
    });
    Object.keys(classesByMonth).forEach((month) => {
      classesByMonth[month] = Array.from(new Set(classesByMonth[month])).sort(
        (a, b) => a - b
      );
    });
    return (
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center' }}>
          <thead>
            <tr>
              <th style={{ padding: '4px' }}></th>
              {months.map((month) => (
                <th key={month} colSpan={classesByMonth[month]?.length || 1} style={{ padding: '4px' }}>
                  {month}
                </th>
              ))}
            </tr>
            <tr>
              <th style={{ borderRight: '1px solid #ccc', padding: '4px' }}></th>
              {months.map((month) =>
                (classesByMonth[month] || [0]).map((clsNum, idx, arr) => (
                  <th
                    key={`${month}-${clsNum}`}
                    style={{
                      border: '1px solid #ccc',
                      padding: '4px',
                      borderBottom: '3px solid #ccc',
                      borderRight: idx === arr.length - 1 ? '3px solid #ccc' : '1px solid #ccc',
                    }}
                  >
                    {clsNum}
                  </th>
                ))
              )}
            </tr>
          </thead>
          <tbody>
            {centerLevels.map((lvl: any) => (
              <tr key={lvl.level}>
                <td style={{ border: '1px solid #ccc', padding: '4px', fontWeight: 'bold' }}>
                  {lvl.level}
                </td>
                {months.map((month) =>
                  (classesByMonth[month] || []).map((clsNum, idx, arr) => {
                    const cls = lvl.classes.find((c: any) => c.classNum === clsNum);
                    return (
                      <td
                        key={`${lvl.level}-${month}-${clsNum}`}
                        style={{
                          border: '1px solid #ccc',
                          padding: '4px',
                          borderRight: idx === arr.length - 1 ? '3px solid #ccc' : '1px solid #ccc',
                        }}
                      >
                        {cls ? cls.classAttendance : 0}
                      </td>
                    );
                  })
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <>
      <Title titleHeader="Attendance Report" />
      <GcPageContainer sx={{ height: '73vh', p: '10px' }}>
        <Grid2 container spacing={2}>
          <Grid2 container size={{ xs: 12, sm: 6 }} spacing={2}>
            <Grid2 size={{ xs: 4.75 }} sx={comparisonGridSx}>
              <SummaryCard
                title={'Registered'}
                value={`${registeredCount} / ${prevMonthTotalAttendance} (Avg attendance)`}
              />
            </Grid2>
            <Grid2
              size={{ xs: 2.5 }}
              sx={{
                ...comparisonGridSx,
                justifyContent: 'center',
                alignItems: 'center',
                padding: 1,
              }}
            >
              As of {prevMonth}
              <FormControl
                size="small"
                sx={{
                  minWidth: 100,
                  backgroundColor: '#f8f8f8',
                  borderRadius: 1,
                  '& .MuiOutlinedInput-root': { borderRadius: '8px' },
                }}
              >
                <Select
                  id="group-select"
                  value={selectedGroup}
                  onChange={(e) =>
                    setSelectedGroup(e.target.value as SelectedGroup)
                  }
                >
                  <MenuItem
                    value="Bal"
                    disabled={!isAdmin && selectedGroup !== 'Bal'}
                  >
                    Balak
                  </MenuItem>

                  <MenuItem
                    value="Balika"
                    disabled={!isAdmin && selectedGroup !== 'Balika'}
                  >
                    Balika
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid2>
            <Grid2 size={{ xs: 4.75 }} sx={comparisonGridSx}>
              <SummaryCard
                title={'Centers'}
                value={`${centersCount} / ${prevMonthActiveCentersCount} (Active)`}
              />
            </Grid2>

            <Grid2 size={{ xs: 12 }}>
              <ChartTitle>
                Attendance comparison by region: previous vs current Month
              </ChartTitle>
              <ChartSubTitle fontSize={15}>
                Previous month: {prevMonth} | Current month: {currentMonth}
              </ChartSubTitle>
              <div style={{ height: '50vh', width: '100%' }}>
                <BarChart
                  chartData={barChartData}
                  customKeys={[prevMonth, currentMonth]}
                  customIndexBy="region"
                  customBottomLegend="Region"
                  customLeftLegend="Attendance %"
                  regionAbbreviations={regionAbbreviations}
                  colorMap={colorMap}
                  groupMode="grouped"
                  label={({ value }) => `${Number(value).toFixed(1)}%`}
                  tooltip={({ id, value, indexValue, data, color }) => {
                    const stats = data.find((d) => d.region === indexValue)
                      ?.tooltipData[id];
                    if (!stats) return null;
                    return (
                      <div
                        style={{
                          ...tooltipStyle,
                          border: `2px solid ${color}`,
                          minWidth: '225px',
                        }}
                      >
                        <div>
                          <strong>
                            {id} - {indexValue}
                          </strong>
                        </div>
                        <div>Filled Attendance: {stats.nonZero}</div>
                        <div>Missed Attendance: {stats.zero}</div>
                      </div>
                    );
                  }}
                />
              </div>
            </Grid2>

            <Grid2 size={{ xs: 12 }}>
              <ChartTitle>
                Total attendance by region for {currentMonth}
              </ChartTitle>

              <PieChart
                chartData={pieRegionData}
                abbreviationMap={regionAbbreviations}
                tooltip={regionPieTooltip}
                arcLabel={(datum) => `${datum.value}%`}
                showCenterText={true}
                centerText={`${overallRegionPercent}%`}
              />
            </Grid2>
          </Grid2>

          <Grid2 size={{ xs: 12, sm: 6 }}>
            <ChartTitle
              sx={{ borderTop: 'none', paddingTop: 0 }}
            >
              Detailed attendance by center
            </ChartTitle>
            <ChartSubTitle
              fontSize={15}
              sx={{ marginBottom: '1rem' }}
            >
              Includes attendance numbers and percentages for each center.
            </ChartSubTitle>
            <GcTable
              columns={columns}
              data={tableDataWithLevels}
              enablePagination={false}
              maxHeight="53vh"
              renderDetailPanel={attendanceDetailPanel}
              toolbarActions={(table) => (
                <GcTooltip title="Export">
                  <IconButton onClick={() => handleExportData(table)}>
                    <FileDownloadIcon />
                  </IconButton>
                </GcTooltip>
              )}
              tableOptions={{
                columnResizeMode: 'onEnd',
                enableColumnResizing: false,
                renderBottomToolbar: false,
                enableExpanding: true,
                initialState: {
                  showColumnFilters: false,
                  columnVisibility: { region: false },
                },
                muiTableFooterCellProps: {
                  sx: { fontWeight: 'bold', fontSize: '0.85rem', color: 'text.primary', bgcolor: 'grey.300' },
                },
              }}
            />
          </Grid2>
        </Grid2>
      </GcPageContainer>
    </>
  );
};

export default AttendanceReport;
