import {
  PieChartData,
  RegistrationByPhaseTableRow,
  RegistrationReportData,
  RegistrationReportTableRow,
} from '../../../common/types/types';

export const buildBarChartData = (data: RegistrationReportData[]) => {
  return data.reduce(
    (acc, curr) => {
      if (!['Registered', 'Pending Liability Form'].includes(curr.status))
        return acc;

      const regionName = curr.region?.regionName || 'Unknown';
      const dep = curr.department || 'Unknown';
      const total = curr.totalStudents || 0;

      let existing = acc.find((item) => item.region === regionName);
      if (!existing) {
        existing = { region: regionName };
        acc.push(existing);
      }

      existing[dep] = (existing[dep] || 0) + total;
      return acc;
    },
    [] as Record<string, any>[]
  );
};

export const getPieChartData = (
  data: RegistrationReportData[],
  department?: string
): PieChartData[] => {
  return data
    .filter(
      (d) =>
        ['Registered', 'Pending Liability Form'].includes(d.status) &&
        (department ? d.department === department : true)
    )
    .reduce<PieChartData[]>((acc, curr) => {
      const regionName = curr.region?.regionName || 'Unknown';
      const existing = acc.find((item) => item.id === regionName);
      if (existing) {
        existing.value += curr.totalStudents || 0;
      } else {
        acc.push({
          id: regionName,
          label: regionName,
          value: curr.totalStudents || 0,
        });
      }
      return acc;
    }, []);
};

export const transformToRegistrationTable = (
  currentData: RegistrationReportData[],
  lastYearData: RegistrationReportData[],
  role: string,
  department: string,
  centers: { centerId: number }[]
): RegistrationReportTableRow[] => {
  const allWingAccess =
    role === 'it-admin' || role === 'rgc' || role === 'Pujya-Santo';
  const allowedCenterIds = new Set(centers.map((c) => c.centerId));
  const groupedMap = new Map<string, RegistrationReportTableRow>();
  const groupKey = (item: RegistrationReportData) =>
    `${item.center?.centerName || 'Unknown'}-${item.department}`;

  const filterAllowed = (item: RegistrationReportData): boolean => {
    if (allWingAccess) return true;
    const centerId = item.center?.centerId;
    return (
      item.department === department &&
      centerId != null &&
      allowedCenterIds.has(centerId)
    );
  };

  currentData.filter(filterAllowed).forEach((item) => {
    const key = groupKey(item);
    const centerName = item.center?.centerName || 'Unknown';
    const department = item.department;
    const totalStudents = item.totalStudents || 0;
    const isRegistered = item.status === 'Registered';
    const isPendingLiability = item.status === 'Pending Liability Form';
    if (!groupedMap.has(key)) {
      groupedMap.set(key, {
        centerName,
        department,
        registered: 0,
        pendingLiability: 0,
        invited: 0,
        total: 0,
        lastYear: 0,
        comparisonPercent: 'N/A',
        newRegistrations: 0,
        existingRegistrations: 0,
      });
    }
    const row = groupedMap.get(key)!;
    if (isRegistered) row.registered += totalStudents;
    if (isPendingLiability) row.pendingLiability += totalStudents;
    if (isRegistered || isPendingLiability) {
      if (item.registrationType === 'new') {
        row.newRegistrations += totalStudents;
      }
      if (item.registrationType === 'existing') {
        row.existingRegistrations += totalStudents;
      }
    }
    row.invited += totalStudents;
    row.total = row.registered + row.pendingLiability;
  });

  lastYearData.filter(filterAllowed).forEach((item) => {
    const key = groupKey(item);
    const totalStudents = item.totalStudents || 0;
    if (!groupedMap.has(key)) {
      groupedMap.set(key, {
        centerName: item.center?.centerName || 'Unknown',
        department: item.department,
        registered: 0,
        pendingLiability: 0,
        invited: 0,
        total: 0,
        lastYear: 0,
        comparisonPercent: 'N/A',
        newRegistrations: 0,
        existingRegistrations: 0,
      });
    }
    const row = groupedMap.get(key)!;
    row.lastYear += totalStudents;
    row.comparisonPercent =
      row.lastYear > 0
        ? `${((row.total / row.lastYear) * 100).toFixed(1)}%`
        : 'N/A';
  });
  return Array.from(groupedMap.values()).sort((a, b) =>
    a.centerName.localeCompare(b.centerName)
  );
};

export const summarizeByRegion = (
  currentYear: RegistrationReportData[],
  lastYear: RegistrationReportData[] = []
): RegistrationByPhaseTableRow[] => {
  const summaryMap = new Map<string, RegistrationByPhaseTableRow>();
  currentYear.forEach((item) => {
    const region = item.region.regionName;
    const phase = item.phase;
    const students = item.totalStudents;
    const type = item.registrationType;
    const status = item.status;
    if (status !== 'Registered' && status !== 'Pending Liability Form') return;
    if (!summaryMap.has(region)) {
      summaryMap.set(region, {
        regionName: region,
        phase1: 0,
        phase2: 0,
        phase3: 0,
        total: 0,
        phase1New: 0,
        phase1Existing: 0,
        phase2New: 0,
        phase2Existing: 0,
        phase3New: 0,
        phase3Existing: 0,
        totalNew: 0,
        totalExisting: 0,
        lastYearTotal: 0,
      });
    }
    const regionData = summaryMap.get(region)!;
    const validPhases = ['Phase-1', 'Phase-2', 'Phase-3'];
    if (typeof phase === 'string' && validPhases.includes(phase)) {
      const phaseIndex = phase.split('-')[1];
      const phaseBase = `phase${phaseIndex}`;

      regionData[phaseBase] += students;
      regionData.total += students;

      if (type === 'new') {
        regionData[`${phaseBase}New`] += students;
        regionData.totalNew += students;
      } else if (type === 'existing') {
        regionData[`${phaseBase}Existing`] += students;
        regionData.totalExisting += students;
      }
    }
  });
  lastYear.forEach((item) => {
    const region = item.region.regionName;
    const students = item.totalStudents;
    const status = item.status;
    if (status !== 'Registered' && status !== 'Pending Liability Form') return;
    if (!summaryMap.has(region)) {
      summaryMap.set(region, {
        regionName: region,
        phase1: 0,
        phase2: 0,
        phase3: 0,
        total: 0,
        phase1New: 0,
        phase1Existing: 0,
        phase2New: 0,
        phase2Existing: 0,
        phase3New: 0,
        phase3Existing: 0,
        totalNew: 0,
        totalExisting: 0,
        lastYearTotal: students,
      });
    } else {
      summaryMap.get(region)!.lastYearTotal! += students;
    }
  });

  const regionRows = Array.from(summaryMap.values());
  const totalRow: RegistrationByPhaseTableRow = {
    regionName: 'Total',
    phase1: 0,
    phase2: 0,
    phase3: 0,
    total: 0,
    phase1New: 0,
    phase1Existing: 0,
    phase2New: 0,
    phase2Existing: 0,
    phase3New: 0,
    phase3Existing: 0,
    totalNew: 0,
    totalExisting: 0,
    lastYearTotal: 0,
  };
  for (const row of regionRows) {
    totalRow.phase1 += row.phase1;
    totalRow.phase2 += row.phase2;
    totalRow.phase3 += row.phase3;
    totalRow.total += row.total;
    totalRow.phase1New += row.phase1New;
    totalRow.phase1Existing += row.phase1Existing;
    totalRow.phase2New += row.phase2New;
    totalRow.phase2Existing += row.phase2Existing;
    totalRow.phase3New += row.phase3New;
    totalRow.phase3Existing += row.phase3Existing;
    totalRow.totalNew += row.totalNew;
    totalRow.totalExisting += row.totalExisting;
    totalRow.lastYearTotal! += row.lastYearTotal ?? 0;
  }
  return [...regionRows, totalRow];
};

export const getTotal = (data: RegistrationReportData[]) => {
  return data.reduce((sum, item) => {
    const isRegistered =
      item.status === 'Registered' || item.status === 'Pending Liability Form';
    return isRegistered ? sum + (item.totalStudents || 0) : sum;
  }, 0);
};
