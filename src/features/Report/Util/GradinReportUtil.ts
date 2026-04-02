import { LineChartSeries } from '../../../common/components/Chart/LineChart/LineChart';
import {
  GradingReportData,
  GradingReportTableRow,
  PieChartData,
} from '../../../common/types/types';

interface BarChartDatum {
  region: string;
  [key: string]: any;
}

export const buildAppearedAndPassedChartData = (
  data: GradingReportData[]
): {
  appearedData: BarChartDatum[];
  passedData: BarChartDatum[];
} => {
  const grouped: Record<
    string,
    Record<
      string,
      {
        appeared: number;
        passed: number;
        total: number;
      }
    >
  > = {};
  data.forEach((item) => {
    const region = item.region?.regionName || 'Unknown';
    const department = item.department || 'Unknown';
    if (!grouped[region]) grouped[region] = {};
    if (!grouped[region][department]) {
      grouped[region][department] = { appeared: 0, passed: 0, total: 0 };
    }
    grouped[region][department].total += item.totalStudents || 0;
    if (item.appearedInFinal === 'Y') {
      grouped[region][department].appeared += item.totalStudents || 0;
      if (item.result === 'Passed' || item.result === 'Grace Passed') {
        grouped[region][department].passed += item.totalStudents || 0;
      }
    }
  });
  const appearedData: BarChartDatum[] = [];
  const passedData: BarChartDatum[] = [];
  for (const region in grouped) {
    const appearedEntry: BarChartDatum = { region };
    const passedEntry: BarChartDatum = { region };
    for (const department in grouped[region]) {
      const { appeared, passed, total } = grouped[region][department];
      const appearedPercent = total > 0 ? (appeared / total) * 100 : 0;
      const passedPercent = appeared > 0 ? (passed / appeared) * 100 : 0;
      appearedEntry[department] = appearedPercent;
      passedEntry[department] = passedPercent;
      const meta = { appeared, passed, total };
      appearedEntry[`${department}Meta`] = meta;
      passedEntry[`${department}Meta`] = meta;
    }
    appearedData.push(appearedEntry);
    passedData.push(passedEntry);
  }
  return { appearedData, passedData };
};

export const getPieChartData = (
  data: GradingReportData[],
  department: string,
  expectedResults: string[] = ['Passed', 'Failed', 'Grace Passed']
): PieChartData[] => {
  const resultMap = new Map<string, number>();

  data.forEach((entry) => {
    if (entry.appearedInFinal === 'Y' && entry.department === department) {
      const key = entry.result;
      const current = resultMap.get(key) || 0;
      resultMap.set(key, current + entry.totalStudents);
    }
  });

  return expectedResults.map((key) => ({
    id: key,
    label: key,
    value: resultMap.get(key) || 0,
  }));
};

export const transformLineData = (
  currentYearData: GradingReportData[],
  lastYearData: GradingReportData[],
  selectedDept: 'Bal' | 'Balika' | 'All',
  currentYear: string,
  lastYear: string
): { series: LineChartSeries[]; years: string[] } => {
  const validResults = ['Passed', 'Grace Passed'];

  const colorPalette = [
    '#E06666',
    '#66A3E0',
    '#66E0A3',
    '#E0E066',
    '#E09966',
    '#9966E0',
    '#E06699',
    '#66E0C0',
    '#E0A366',
    '#66B3E0',
    '#E0E066',
    '#99E066',
  ];

  const addYear = (data: GradingReportData[], year: string) =>
    data.map((d) => ({ ...d, __year: year }));

  const combined = [
    ...addYear(lastYearData, lastYear),
    ...addYear(currentYearData, currentYear),
  ];

  const filtered = combined.filter(({ department }) =>
    selectedDept === 'All' ? true : department === selectedDept
  );

  const passedRecords = filtered.filter(
    (d) => d.appearedInFinal === 'Y' && validResults.includes(d.result)
  );

  const map: Record<string, Record<string, number>> = {};

  passedRecords.forEach(({ region, department, __year, totalStudents }) => {
    const key = `${region.regionName} - ${department}`;
    if (!map[key]) map[key] = {};
    map[key][__year] = (map[key][__year] || 0) + totalStudents;
  });

  const years = [lastYear, currentYear];

  const keys = Object.keys(map);

  const series: LineChartSeries[] = keys.map((key, index) => {
    const color = colorPalette[index % colorPalette.length];
    return {
      id: key,
      color,
      data: years.map((y) => ({
        x: y,
        y: map[key][y] || 0,
        color,
      })),
    };
  });

  return { series, years };
};

export const transformToGradingReportTable = (
  currentYearData: GradingReportData[],
  lastYearData: GradingReportData[],
  role: string,
  department: string,
  centers: { centerId: number }[]
): GradingReportTableRow[] => {
  const allWingAccess =
    role === 'it-admin' || role === 'rgc' || role === 'Pujya-Santo';
  const allowedCenterIds = new Set(centers.map((c) => c.centerId));
  const filterAllowed = (item: GradingReportData): boolean => {
    if (allWingAccess) return true;
    const centerId = item.center?.centerId;
    return (
      item.department === department &&
      centerId != null &&
      allowedCenterIds.has(centerId)
    );
  };
  type CenterKey = string;
  const groupKey = (item: GradingReportData): CenterKey =>
    `${item.center?.centerName || 'Unknown'}-${item.region?.regionName || 'Unknown'}-${item.department}`;

  const groupedMap = new Map<CenterKey, GradingReportTableRow>();

  const processDataset = (
    data: GradingReportData[],
    isCurrentYear: boolean
  ) => {
    data.filter(filterAllowed).forEach((item) => {
      const key = groupKey(item);
      const centerName = item.center?.centerName || 'Unknown';
      const regionName = item.region?.regionName || 'Unknown';
      const department = item.department;
      const totalStudents = item.totalStudents || 0;
      if (!groupedMap.has(key)) {
        groupedMap.set(key, {
          centerName,
          regionName,
          department,
          invited: 0,
          appeared: 0,
          passed: 0,
          currentPassedPercent: '',
          lastPassedPercent: '',
        });
      }
      const row = groupedMap.get(key)!;
      if (isCurrentYear) {
        row.invited += totalStudents;
        if (item.appearedInFinal === 'Y') {
          row.appeared += totalStudents;
          if (item.result === 'Passed' || item.result === 'Grace Passed') {
            row.passed += totalStudents;
          }
        }
      } else {
        const lastAppeared = item.appearedInFinal === 'Y' ? totalStudents : 0;
        const lastPassed =
          item.appearedInFinal === 'Y' &&
          (item.result === 'Passed' || item.result === 'Grace Passed')
            ? totalStudents
            : 0;
        const existingRow = row as any;
        existingRow.lastAppeared =
          (existingRow.lastAppeared || 0) + lastAppeared;
        existingRow.lastPassed = (existingRow.lastPassed || 0) + lastPassed;
      }
    });
  };
  processDataset(currentYearData, true);
  processDataset(lastYearData, false);
  groupedMap.forEach((row: any) => {
    const currentPercent =
      row.appeared > 0
        ? ((row.passed / row.appeared) * 100).toFixed(1) + '%'
        : '0%';
    const lastPercent =
      row.lastAppeared > 0
        ? ((row.lastPassed / row.lastAppeared) * 100).toFixed(1) + '%'
        : '0%';
    row.currentPassedPercent = currentPercent;
    row.lastPassedPercent = lastPercent;
    delete row.lastAppeared;
    delete row.lastPassed;
  });
  return Array.from(groupedMap.values()).sort((a, b) =>
    a.centerName.localeCompare(b.centerName)
  );
};
