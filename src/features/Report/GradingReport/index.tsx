import React, { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Chip,
  FormControl,
  Grid2,
  InputLabel,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Select,
  SelectChangeEvent,
  Typography,
} from '@mui/material';
import GcPageContainer from '../../../common/components/GcPageContainer';
import CancelIcon from '@mui/icons-material/Cancel';
import Title from '../../../common/components/Title';
import { comparisonGridSx, SummaryTable, SummaryTableHeader, SummaryTableRow, ChartTitle, ChartSubTitle } from '../styles';
import BarChart from '../../../common/components/Chart/BarChart/BarChart';
import {
  MRT_ColumnDef,
  MRT_GlobalFilterTextField,
  MRT_ShowHideColumnsButton,
  MRT_ToggleFiltersButton,
  MRT_ToggleFullScreenButton,
} from 'material-react-table';
import { fetchAllGradingData } from '../../../api/reports/gradingApi';
import { regionAbbreviations } from '../Util/AttendanceReportUtil';
import { GcTable } from '../../../common/components/GcTable';

// ── Maximum marks per grade type ─────────────────────────────────────────────
// Attendance : Fall 10  | Spring 10
// Homework   : Fall 10  | Spring 10
// Quiz 1     : Fall 20  | Spring —  (quiz1 field)
// Quiz 2     : Fall 20  | Spring —  (quiz2 field)
// Quiz 3     : Spring 20| Fall  —   (quiz3 field, displayed as Quiz1 Spring)
// Quiz 4     : Spring 20| Fall  —   (quiz4 field, displayed as Quiz2 Spring)
// Oral       : Fall 10  | Spring 10
// Written    : Fall 30  | Spring 30
// ─────────────────────────────────────────────────────────────────────────────
// Max per term : 100   (10+10+20+20+10+30)
// Max overall  : 200   (Fall 100 + Spring 100)
const MAX_TERM_MARKS = 100;
const MAX_TOTAL_MARKS = 200;

/** Pass threshold as a fraction of max total (e.g. 60 out of 200 → 60 pts) */
const PASS_TOTAL_THRESHOLD = 60;
/** Pass threshold per term (e.g. 60 out of 100 → 60 pts) */
const PASS_TERM_THRESHOLD = 60;

// Marks distribution rows used for the legend panel
const MARKS_DISTRIBUTION = [
  { label: 'Attendance', fall: 10, spring: 10 },
  { label: 'Homework', fall: 10, spring: 10 },
  { label: 'Quiz 1', fall: 20, spring: 0 },
  { label: 'Quiz 2', fall: 20, spring: 0 },
  { label: 'Quiz 3', fall: 0, spring: 20 },
  { label: 'Quiz 4', fall: 0, spring: 20 },
  { label: 'Oral', fall: 10, spring: 10 },
  { label: 'Written', fall: 30, spring: 30 },
] as const;

// ── Filter option constants ───────────────────────────────────────────────────
type TermOption = 'Fall' | 'Spring';
type GradeTypeOption =
  | 'Attendance'
  | 'Homework'
  | 'Quiz1'
  | 'Quiz2'
  | 'Oral'
  | 'Written';
type DeptOption = 'Bal' | 'Balika';

const ALL_DEPTS: DeptOption[] = ['Bal', 'Balika'];
const ALL_TERMS: TermOption[] = ['Fall', 'Spring'];
const ALL_GRADE_TYPES: GradeTypeOption[] = [
  'Attendance',
  'Homework',
  'Quiz1',
  'Quiz2',
  'Oral',
  'Written',
];

// ── Local types (not touching shared types.ts) ────────────────────────────────
interface StudentGradeRecord {
  department: string;
  region: { regionId: number; code: string; regionName: string };
  center: { centerId: number; code: string; centerName: string; regionId: number };
  teamId: number;
  team: string;
  level: string;
  grades: {
    fallAttendance: number;
    springAttendance: number;
    fallHwTotal: number;
    springHwTotal: number;
    quiz1: number;
    quiz2: number;
    fallOral: number;
    springOral: number;
    fallWritten: number;
    springWritten: number;
    fallTotal: number;
    springTotal: number;
    total: number;
    [key: string]: any;
  };
  [key: string]: any;
}

interface CenterTableRow {
  center: string;
  region: string;
  registered: number;
  fallAppeared: number;
  fallPassed: number;
  springAppeared: number;
  springPassed: number;
}

// ── Helpers (base – always use full logic for main cards) ─────────────────────
const fallAppearedBase = (r: StudentGradeRecord) => r.grades.fallWritten > 0;
const springAppearedBase = (r: StudentGradeRecord) => r.grades.springWritten > 0;
const everAppearedBase = (r: StudentGradeRecord) =>
  fallAppearedBase(r) || springAppearedBase(r);
const overallPassed = (r: StudentGradeRecord) =>
  r.grades.total >= PASS_TOTAL_THRESHOLD;
const fallPassedBase = (r: StudentGradeRecord) =>
  fallAppearedBase(r) && r.grades.fallTotal >= PASS_TERM_THRESHOLD;
const springPassedBase = (r: StudentGradeRecord) =>
  springAppearedBase(r) && r.grades.springTotal >= PASS_TERM_THRESHOLD;

// ── Filtered helpers (for dropdowns) ─────────────────────────────────────────
/** Raw score for a given term + grade type combination */
const getGradeScore = (
  r: StudentGradeRecord,
  term: TermOption,
  gt: GradeTypeOption
): number => {
  const g = r.grades;
  switch (gt) {
    case 'Attendance':
      return term === 'Fall' ? g.fallAttendance ?? 0 : g.springAttendance ?? 0;
    case 'Homework':
      return term === 'Fall' ? g.fallHwTotal ?? 0 : g.springHwTotal ?? 0;
    case 'Quiz1':
      return term === 'Fall' ? g.quiz1 ?? 0 : g.quiz3 ?? 0;
    case 'Quiz2':
      return term === 'Fall' ? g.quiz2 ?? 0 : g.quiz4 ?? 0;
    case 'Oral':
      return term === 'Fall' ? g.fallOral ?? 0 : g.springOral ?? 0;
    case 'Written':
      return term === 'Fall' ? g.fallWritten ?? 0 : g.springWritten ?? 0;
  }
};

/** Did the student appear (non-zero score) for any selected (term, gradeType) combo? */
const filteredAppeared = (
  r: StudentGradeRecord,
  terms: TermOption[],
  gradeTypes: GradeTypeOption[]
): boolean =>
  terms.some((t) => gradeTypes.some((gt) => getGradeScore(r, t, gt) > 0));

/** Did the student appear in the filtered context AND pass overall? */
const filteredPassed = (
  r: StudentGradeRecord,
  terms: TermOption[],
  gradeTypes: GradeTypeOption[]
): boolean => filteredAppeared(r, terms, gradeTypes) && overallPassed(r);

/** Did the student appear in a specific term given the selected grade types? */
const filteredTermAppeared = (
  r: StudentGradeRecord,
  term: TermOption,
  gradeTypes: GradeTypeOption[]
): boolean => gradeTypes.some((gt) => getGradeScore(r, term, gt) > 0);

// ── Data transforms ───────────────────────────────────────────────────────────

/** Chart 1 – Pass % per region, grouped by department (filtered) */
const buildPassPercentByRegion = (
  data: StudentGradeRecord[],
  depts: DeptOption[],
  terms: TermOption[],
  gradeTypes: GradeTypeOption[]
): Record<string, any>[] => {
  const map: Record<
    string,
    Record<string, { appeared: number; passed: number }>
  > = {};
  data.forEach((r) => {
    if (!depts.includes(r.department as DeptOption)) return;
    const region = r.region?.regionName || 'Unknown';
    const dept = r.department || 'Unknown';
    if (!map[region]) map[region] = {};
    if (!map[region][dept]) map[region][dept] = { appeared: 0, passed: 0 };
    if (filteredAppeared(r, terms, gradeTypes)) {
      map[region][dept].appeared++;
      if (filteredPassed(r, terms, gradeTypes)) map[region][dept].passed++;
    }
  });
  return Object.entries(map).map(([region, deptMap]) => {
    const row: Record<string, any> = { region };
    Object.entries(deptMap).forEach(([dept, { appeared, passed }]) => {
      row[dept] =
        appeared > 0 ? Number(((passed / appeared) * 100).toFixed(1)) : 0;
      row[`${dept}Meta`] = { appeared, passed };
    });
    return row;
  });
};

/** Chart 2 – Registered / Appeared / Passed totals per region (filtered) */
const buildTotalsByRegion = (
  data: StudentGradeRecord[],
  depts: DeptOption[],
  terms: TermOption[],
  gradeTypes: GradeTypeOption[]
): Record<string, any>[] => {
  const map: Record<
    string,
    { registered: number; appeared: number; passed: number }
  > = {};
  data.forEach((r) => {
    if (!depts.includes(r.department as DeptOption)) return;
    const region = r.region?.regionName || 'Unknown';
    if (!map[region]) map[region] = { registered: 0, appeared: 0, passed: 0 };
    map[region].registered++;
    if (filteredAppeared(r, terms, gradeTypes)) map[region].appeared++;
    if (filteredPassed(r, terms, gradeTypes)) map[region].passed++;
  });
  return Object.entries(map).map(([region, t]) => ({
    region,
    Registered: t.registered,
    Appeared: t.appeared,
    Passed: t.passed,
  }));
};

/** Table – center-wise fall / spring breakdown (filtered by dept + grade types) */
const buildCenterTable = (
  data: StudentGradeRecord[],
  depts: DeptOption[],
  terms: TermOption[],
  gradeTypes: GradeTypeOption[]
): CenterTableRow[] => {
  const map = new Map<string, CenterTableRow>();
  data.forEach((r) => {
    if (!depts.includes(r.department as DeptOption)) return;
    const center = r.center?.centerName || 'Unknown';
    const region = r.region?.regionName || 'Unknown';
    const key = `${center}__${region}`;
    if (!map.has(key)) {
      map.set(key, {
        center,
        region,
        registered: 0,
        fallAppeared: 0,
        fallPassed: 0,
        springAppeared: 0,
        springPassed: 0,
      });
    }
    const row = map.get(key)!;
    row.registered++;
    if (terms.includes('Fall') && filteredTermAppeared(r, 'Fall', gradeTypes)) {
      row.fallAppeared++;
      if (overallPassed(r)) row.fallPassed++;
    }
    if (
      terms.includes('Spring') &&
      filteredTermAppeared(r, 'Spring', gradeTypes)
    ) {
      row.springAppeared++;
      if (overallPassed(r)) row.springPassed++;
    }
  });
  return Array.from(map.values()).sort((a, b) =>
    a.center.localeCompare(b.center)
  );
};

// ── Color maps ────────────────────────────────────────────────────────────────
const passPercentColorMap: Record<string, string> = {
  Bal: '#00b7cc',
  Balika: '#ff928a',
};
const totalsColorMap: Record<string, string> = {
  Registered: '#4a90d9',
  Appeared: '#f5a623',
  Passed: '#7ed321',
};

const tooltipStyle: React.CSSProperties = {
  background: 'white',
  padding: '10px 14px',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  color: '#333',
  fontSize: '14px',
  fontFamily: 'Arial, sans-serif',
};

// ── Summary cards ─────────────────────────────────────────────────────────────
const SummaryCard = ({
  title,
  value,
  small,
}: {
  title: string;
  value: string | number;
  small?: boolean;
}) => {
  return (
    <SummaryTable
      style={small ? { fontSize: '0.8rem' } : undefined}
    >
      <thead>
        <tr>
          <SummaryTableHeader
            style={small ? { padding: '4px 8px', fontSize: '0.75rem' } : undefined}
          >
            {title}
          </SummaryTableHeader>
        </tr>
      </thead>
      <tbody>
        <tr>
          <SummaryTableRow
            style={small ? { padding: '4px 8px', fontSize: '0.85rem' } : undefined}
          >
            {value}
          </SummaryTableRow>
        </tr>
      </tbody>
    </SummaryTable>
  );
};

// ── Multi-select dropdown ─────────────────────────────────────────────────────
function MultiSelect<T extends string>({
  label,
  options,
  value,
  onChange,
  showSelectAll,
}: {
  label: string;
  options: T[];
  value: T[];
  onChange: (v: T[]) => void;
  showSelectAll?: boolean;
}) {
  const handleChange = (e: SelectChangeEvent<T[]>) => {
    const val = e.target.value;
    onChange(typeof val === 'string' ? (val.split(',') as T[]) : val);
  };

  const allChosen = value.length === options.length;
  const handleSelectAll = () => onChange(allChosen ? [] : [...options]);

  return (
    <FormControl size="small" sx={{ minWidth: 110, flex: 1 }}>
      <InputLabel sx={{ fontSize: '0.75rem' }}>{label}</InputLabel>
      <Select<T[]>
        multiple
        value={value}
        onChange={handleChange}
        input={<OutlinedInput label={label} />}
        renderValue={(selected) =>
          (selected as T[]).length === options.length
            ? 'All'
            : (selected as T[]).join(', ')
        }
        sx={{ fontSize: '0.8rem' }}
      >
        {showSelectAll && (
          <MenuItem
            dense
            onMouseDown={(e) => {
              e.preventDefault();
              handleSelectAll();
            }}
            sx={{ fontStyle: 'italic', color: 'text.secondary' }}
          >
            <ListItemText
              primary={allChosen ? 'Deselect All' : 'Select All'}
              primaryTypographyProps={{ fontSize: '0.78rem' }}
            />
          </MenuItem>
        )}
        {options.map((opt) => (
          <MenuItem key={opt} value={opt} dense>
            <ListItemText primary={opt} primaryTypographyProps={{ fontSize: '0.8rem' }} />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

// ── Chart-title suffix builder ────────────────────────────────────────────────
const buildSuffix = (
  depts: DeptOption[],
  terms: TermOption[],
  gradeTypes: GradeTypeOption[]
): string => {
  const parts: string[] = [];
  if (depts.length < ALL_DEPTS.length) parts.push(depts.join(' & '));
  if (terms.length < ALL_TERMS.length) parts.push(terms.join(' & '));
  if (gradeTypes.length < ALL_GRADE_TYPES.length) parts.push(gradeTypes.join(', '));
  return parts.length ? ` · ${parts.join(' · ')}` : '';
};

// ── Component ─────────────────────────────────────────────────────────────────
const GradingReport: React.FC = () => {

  // Raw data
  const [rawData, setRawData] = useState<StudentGradeRecord[]>([]);

  // Main (always-on) card state
  const [totalRegistered, setTotalRegistered] = useState(0);
  const [totalAppeared, setTotalAppeared] = useState(0);
  const [totalPassed, setTotalPassed] = useState(0);
  const [passPercent, setPassPercent] = useState('0.0');

  // Region filter (from chart click)
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  // Dropdown state (all start fully selected)
  const [selDepts, setSelDepts] = useState<DeptOption[]>([...ALL_DEPTS]);
  const [selTerms, setSelTerms] = useState<TermOption[]>(['Fall']);
  const [selGradeTypes, setSelGradeTypes] = useState<GradeTypeOption[]>([...ALL_GRADE_TYPES]);

  useEffect(() => {
    const load = async () => {
      const data: StudentGradeRecord[] = await fetchAllGradingData();

      // Main cards always use the base logic over all data
      let reg = 0,
        app = 0,
        pas = 0;
      data.forEach((r) => {
        reg++;
        if (everAppearedBase(r)) app++;
        if (overallPassed(r)) pas++;
      });
      setTotalRegistered(reg);
      setTotalAppeared(app);
      setTotalPassed(pas);
      setPassPercent(app > 0 ? ((pas / app) * 100).toFixed(1) : '0.0');
      setRawData(data);
    };
    load();
  }, []);

  // ── Derived chart / table data (recomputed on filter changes) ───────────────
  const passPercentData = useMemo(
    () => buildPassPercentByRegion(rawData, selDepts, selTerms, selGradeTypes),
    [rawData, selDepts, selTerms, selGradeTypes]
  );

  const totalsByRegionData = useMemo(
    () => buildTotalsByRegion(rawData, selDepts, selTerms, selGradeTypes),
    [rawData, selDepts, selTerms, selGradeTypes]
  );

  const tableData = useMemo(
    () => buildCenterTable(rawData, selDepts, selTerms, selGradeTypes),
    [rawData, selDepts, selTerms, selGradeTypes]
  );

  // ── Derived new-card stats ───────────────────────────────────────────────────
  const filteredStats = useMemo(() => {
    let reg = 0,
      app = 0,
      pas = 0;
    rawData.forEach((r) => {
      if (!selDepts.includes(r.department as DeptOption)) return;
      reg++;
      if (filteredAppeared(r, selTerms, selGradeTypes)) {
        app++;
        if (filteredPassed(r, selTerms, selGradeTypes)) pas++;
      }
    });
    return {
      registered: reg,
      appeared: app,
      passed: pas,
      passPercent: app > 0 ? ((pas / app) * 100).toFixed(1) : '0.0',
    };
  }, [rawData, selDepts, selTerms, selGradeTypes]);

  // Hide new cards only when every dropdown is fully selected (no active filter)
  const allSelected =
    selDepts.length === ALL_DEPTS.length &&
    selTerms.length === ALL_TERMS.length &&
    selGradeTypes.length === ALL_GRADE_TYPES.length;
  const hideNewCards = allSelected;

  // ── Department keys for chart 1 ─────────────────────────────────────────────
  const deptKeys = useMemo(() => {
    const keys = new Set<string>();
    passPercentData.forEach((row) =>
      Object.keys(row).forEach((k) => {
        if (k !== 'region' && !k.endsWith('Meta')) keys.add(k);
      })
    );
    return Array.from(keys);
  }, [passPercentData]);

  // ── Chart title suffixes ─────────────────────────────────────────────────────
  const suffix = buildSuffix(selDepts, selTerms, selGradeTypes);

  // ── Table (region-filtered) ──────────────────────────────────────────────────
  const filteredTableData = useMemo(
    () =>
      selectedRegion
        ? tableData.filter((row) => row.region === selectedRegion)
        : tableData,
    [selectedRegion, tableData]
  );

  // Dynamic column visibility: hide spring columns if only Fall selected, vice versa
  const hideSpring = selTerms.length === 1 && selTerms[0] === 'Fall';
  const hideFall = selTerms.length === 1 && selTerms[0] === 'Spring';

  const columns = useMemo<MRT_ColumnDef<CenterTableRow>[]>(
    () => [
      {
        accessorKey: 'region',
        header: 'Region',
        size: 100,
        filterFn: 'equals',
        filterVariant: 'multi-select',
      },
      {
        accessorKey: 'center',
        header: 'Center',
        size: 130,
        filterFn: 'equals',
        filterVariant: 'multi-select',
      },
      { accessorKey: 'registered', header: 'Registered', size: 90 },
      {
        accessorKey: 'fallAppeared',
        header: 'Fall Appeared',
        size: 110,
      },
      {
        accessorKey: 'fallPassed',
        header: 'Fall Passed',
        size: 100,
      },
      {
        accessorKey: 'springAppeared',
        header: 'Spring Appeared',
        size: 120,
      },
      {
        accessorKey: 'springPassed',
        header: 'Spring Passed',
        size: 110,
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );


  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <>
      <Title titleHeader="Grading Report" />
      <GcPageContainer sx={{ height: '73vh', p: '10px' }}>
        <Grid2 container spacing={2}>

          {/* ── Row 1: Main cards + Dropdowns / Filtered cards ─────────────── */}
          {/* Left: 3 main summary cards */}
          <Grid2 size={{ xs: 12, sm: 6 }}>
            <Grid2
              container
              spacing={1}
              sx={{ height: '100%', alignContent: 'center' }}
            >
              <Grid2 size={4} sx={comparisonGridSx}>
                <SummaryCard title="Total Registered" value={totalRegistered} />
              </Grid2>
              <Grid2 size={4} sx={comparisonGridSx}>
                <SummaryCard title="Total Appeared" value={totalAppeared} />
              </Grid2>
              <Grid2 size={4} sx={comparisonGridSx}>
                <SummaryCard
                  title="Passed"
                  value={`${totalPassed} (${passPercent}%)`}
                />
              </Grid2>
            </Grid2>
          </Grid2>

          {/* Right: Dropdowns (top half) + filtered cards (bottom half) */}
          <Grid2 size={{ xs: 12, sm: 6 }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                gap: 1,
              }}
            >
              {/* Dropdowns */}
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', flex: 1, alignItems: 'center' }}>
                <MultiSelect
                  label="Department"
                  options={ALL_DEPTS}
                  value={selDepts}
                  onChange={setSelDepts}
                />
                <MultiSelect
                  label="Term"
                  options={ALL_TERMS}
                  value={selTerms}
                  onChange={setSelTerms}
                />
                <MultiSelect
                  label="Grade Type"
                  options={ALL_GRADE_TYPES}
                  value={selGradeTypes}
                  onChange={setSelGradeTypes}
                  showSelectAll
                />
              </Box>

              {/* Filtered summary cards — hidden when all dropdowns fully selected or both terms selected */}
              {!hideNewCards && (
                <Box
                  sx={{
                    display: 'flex',
                    gap: 1,
                    flex: 1,
                    alignItems: 'center',
                  }}
                >
                  <Box sx={{ flex: 1 }}>
                    <SummaryCard
                      small
                      title="Registered"
                      value={filteredStats.registered}
                    />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <SummaryCard
                      small
                      title="Appeared"
                      value={filteredStats.appeared}
                    />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <SummaryCard
                      small
                      title="Passed"
                      value={`${filteredStats.passed} (${filteredStats.passPercent}%)`}
                    />
                  </Box>
                </Box>
              )}
            </Box>
          </Grid2>

          {/* ── Row 2: Bar charts (left) + table (right) ───────────────────── */}
          <Grid2 size={{ xs: 12, sm: 6 }}>

            {/* Chart 1 – Pass % by region */}
            <ChartTitle>
              {`Pass % by Region${suffix}`}
            </ChartTitle>
            <ChartSubTitle fontSize={15}>
              Click a region bar to filter the center table
            </ChartSubTitle>
            <div style={{ height: '32vh', width: '100%' }}>
              <BarChart
                chartData={passPercentData}
                customKeys={deptKeys}
                customIndexBy="region"
                customBottomLegend="Region"
                customLeftLegend="Pass %"
                regionAbbreviations={regionAbbreviations}
                colorMap={passPercentColorMap}
                groupMode="grouped"
                label={({ value }) => `${Number(value).toFixed(1)}%`}
                onBarClick={(indexValue) =>
                  setSelectedRegion((prev) =>
                    prev === String(indexValue) ? null : String(indexValue)
                  )
                }
                tooltip={({ id, value, indexValue, data, color }) => {
                  const row = data.find((d) => d.region === indexValue);
                  const meta = row?.[`${id}Meta`];
                  return (
                    <div
                      style={{
                        ...tooltipStyle,
                        border: `2px solid ${color}`,
                        minWidth: '200px',
                      }}
                    >
                      <div>
                        <strong>
                          {id} – {indexValue}
                        </strong>
                      </div>
                      {meta && (
                        <>
                          <div>Appeared: {meta.appeared}</div>
                          <div>Passed: {meta.passed}</div>
                        </>
                      )}
                      <div>Pass %: {Number(value).toFixed(1)}%</div>
                    </div>
                  );
                }}
              />
            </div>

            {/* Chart 2 – Registered / Appeared / Passed by region */}
            <ChartTitle>
              {`Registered, Appeared & Passed by Region${suffix}`}
            </ChartTitle>
            <div style={{ height: '32vh', width: '100%' }}>
              <BarChart
                chartData={totalsByRegionData}
                customKeys={['Registered', 'Appeared', 'Passed']}
                customIndexBy="region"
                customBottomLegend="Region"
                customLeftLegend="Count"
                regionAbbreviations={regionAbbreviations}
                colorMap={totalsColorMap}
                groupMode="grouped"
                tooltip={({ id, value, indexValue, color }) => (
                  <div
                    style={{
                      ...tooltipStyle,
                      border: `2px solid ${color}`,
                      minWidth: '160px',
                    }}
                  >
                    <div>
                      <strong>
                        {id} – {indexValue}
                      </strong>
                    </div>
                    <div>Count: {value}</div>
                  </div>
                )}
              />
            </div>
          </Grid2>

          {/* ── Right column: table ─────────────────────────────────────────── */}
          <Grid2 size={{ xs: 12, sm: 6 }}>
            <ChartTitle
              sx={{ borderTop: 'none', paddingTop: 0 }}
            >
              {`Center-wise Grading Detail${suffix}`}
            </ChartTitle>
            <ChartSubTitle
              fontSize={15}
              sx={{ marginBottom: '1rem' }}
            >
              {selectedRegion
                ? `Filtered by region: ${selectedRegion}`
                : 'All regions — click a bar in chart 1 to filter'}
            </ChartSubTitle>
            <GcTable
              columns={columns}
              data={filteredTableData}
              enablePagination={false}
              maxHeight="53vh"
              tableOptions={{
                columnResizeMode: 'onEnd',
                enableColumnResizing: false,
                renderBottomToolbar: false,
                initialState: { showColumnFilters: false },
                state: {
                  columnVisibility: {
                    region: false,
                    fallAppeared: !hideFall,
                    fallPassed: !hideFall,
                    springAppeared: !hideSpring,
                    springPassed: !hideSpring,
                  },
                },
                muiTableFooterCellProps: {
                  sx: { fontWeight: 'bold', fontSize: '0.85rem', color: 'text.primary', bgcolor: 'grey.300' },
                },
                renderTopToolbar: ({ table }) => (
                  <Box
                    sx={{
                      display: 'flex',
                      gap: '0.5rem',
                      p: '8px',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                    }}
                  >
                    {selectedRegion && (
                      <Chip
                        label={`Region: ${selectedRegion}`}
                        onDelete={() => setSelectedRegion(null)}
                        deleteIcon={<CancelIcon />}
                        color="primary"
                        size="small"
                      />
                    )}
                    <Box sx={{ display: 'flex', gap: '0.5rem', alignItems: 'center', ml: 'auto' }}>
                      <MRT_GlobalFilterTextField table={table} />
                      <MRT_ToggleFiltersButton table={table} />
                      <MRT_ShowHideColumnsButton table={table} />
                      <MRT_ToggleFullScreenButton table={table} />
                    </Box>
                  </Box>
                ),
              }}
            />

            {/* ── Marks distribution legend ──────────────────────────────── */}
            <Box
              sx={{
                mt: 1.5,
                p: '6px 10px',
                border: '1px solid #ddd',
                borderRadius: 1,
                backgroundColor: '#fafafa',
              }}
            >
              <Typography
                sx={{
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  mb: 0.5,
                  color: 'text.secondary',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Marks Distribution (max {MAX_TOTAL_MARKS} total)
              </Typography>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '0.68rem',
                  color: '#555',
                }}
              >
                <thead>
                  <tr style={{ borderBottom: '1px solid #ddd' }}>
                    <th style={{ textAlign: 'left', padding: '2px 4px', fontWeight: 600 }}>Component</th>
                    <th style={{ textAlign: 'center', padding: '2px 4px', fontWeight: 600 }}>Fall</th>
                    <th style={{ textAlign: 'center', padding: '2px 4px', fontWeight: 600 }}>Spring</th>
                  </tr>
                </thead>
                <tbody>
                  {MARKS_DISTRIBUTION.map((row) => (
                    <tr key={row.label}>
                      <td style={{ padding: '1px 4px' }}>{row.label}</td>
                      <td style={{ textAlign: 'center', padding: '1px 4px' }}>{
                        row.fall > 0 ? row.fall : '—'
                      }</td>
                      <td style={{ textAlign: 'center', padding: '1px 4px' }}>{
                        row.spring > 0 ? row.spring : '—'
                      }</td>
                    </tr>
                  ))}
                  <tr style={{ borderTop: '1px solid #ddd', fontWeight: 600 }}>
                    <td style={{ padding: '2px 4px' }}>Total</td>
                    <td style={{ textAlign: 'center', padding: '2px 4px' }}>{MAX_TERM_MARKS}</td>
                    <td style={{ textAlign: 'center', padding: '2px 4px' }}>{MAX_TERM_MARKS}</td>
                  </tr>
                </tbody>
              </table>
              <Typography sx={{ fontSize: '0.65rem', color: 'text.disabled', mt: 0.5 }}>
                Pass threshold: {PASS_TOTAL_THRESHOLD} pts overall · {PASS_TERM_THRESHOLD} pts per term
              </Typography>
            </Box>
          </Grid2>

        </Grid2>
      </GcPageContainer>
    </>
  );
};

export default GradingReport;
