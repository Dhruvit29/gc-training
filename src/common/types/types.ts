export interface Region {
  regionId: number;
  code: string;
  regionName: string;
}

export interface Center {
  centerId: number | null;
  code: string | null;
  centerName: string;
  regionId: number | null;
}

export type UserRole = 'it-admin' | 'gc-admin' | 'rgc' | 'cgc' | 'gc' | 'gk' | string;

export interface User {
  displayName: string | undefined | null;
  mail: string;
  role: UserRole;
}

export interface UserDetails {
  userId: number;
  bkId: string;
  displayName: string;
  mail: string;
  jobTitle: string;
  centerName?: string;
  regionName?: string;
}

export interface GcUser {
  userId: number;
  externalUserId: string;
  displayName: string;
  givenName: string;
  surname: string;
  jobTitle?: string;
  mail?: string;
  upn?: string;
  bkId?: string;
  city?: string;
  companyName?: string;
  department: string;
  state?: string;
  isDeleted: string;
  misId?: number;
  bapsId?: string;
  bapsMail?: string;
  primarySeva?: string;
  secondarySeva?: string;
  loggedInAt?: string | null;
}

export interface Cluster {
  clusterId: number;
  clusterName: string;
  centerId: number | undefined | null;
  center: string;
  regionId: number | undefined;
  region: string;
  clusterAddress?: string | null;
  clusterLeadId?: number | null;
  clusterLeadName?: string | null;
  clusterLeadPhone?: string | null;
  vicharanSant?: string | null;
  isDeleted?: string | null;
}

export interface Team {
  id: number;
  description: string;
  displayName: string;
  mailNickname: string;
}

export interface UserTeam {
  bkId: string;
  mail: string;
  teamId: number;
  displayName: string;
  description: string;
  role: string;
}

export interface RegistrationDetails {
  bkId: string;
  firstName: string;
  middleName: string;
  lastName: string;
  bkGroup: string;
  wing: string;
  centerName: string;
  cluster: string;
  region: string;
  batch: string;
  currentLevel: string;
  nextLevel: string;
  levelConfirmation: string;
  levelConfirmedBy: string;
  status: string;
  paymentDate: string;
  registrationType: string;
  bookDistributed: string;
  bookDistributedBy: string;
  bookDistributedDate: string;
  reviewedByRGCL: string;
  revisionBy: string;
  registrationId: number;
  revisionDate: string;
}

export interface TeamStudent {
  bkId: string;
  userId: number;
  displayName: string;
  jobTitle: string;
  mail: string;
  bapsMail?: string;
  primarySeva?: string | null;
  secondarySeva?: string | null;
  roleNames?: string[] | null;
  role?: string | null;
}

export interface StudentAttendance {
  bkId: string;
  displayName: string;
  isPresent: number;
  userId: number;
}

export interface UserAttendance {
  userId: number;
  teamId: number;
  classNum: number;
  isPresent: number;
  classDate: Date;
}

export interface TeamAttendance {
  teamId: number;
  classNum: number;
  classDate: Date;
  attendanceStatus: StudentAttendance[];
}

export interface BookSummary {
  cluster: string;
  center: string;
  batch: string;
  balL1: number;
  balL2: number;
  balL3: number;
  balL4: number;
  balL5: number;
  balL6: number;
  balikaL1: number;
  balikaL2: number;
  balikaL3: number;
  balikaL4: number;
  balikaL5: number;
  balikaL6: number;
  totalBooks: number;
  orderDate: string | null;
  shippedDate: string | null;
  shipmentTrackingNum: string | null;
  numOfBoxes: number | null;
  clusterShipmentReceivedDate: string | null;
  centerShipmentReceivedDate: string | null;
  validationOfBookCount: number | null;
}

export interface CenterSummary {
  bkWing: string | null;
  centerId: number | null;
  centerName: string;
  totalBooks: number;
  l1: number;
  l2: number;
  l3: number;
  l4: number;
  l5: number;
  l6: number;
}

export interface ClusterData {
  yearId: number;
  calendarYear: string;
  batch: string;
  clusterId: number;
  clusterName: string;
  clusterAddress: string | null;
  clusterLeadId: number | null;
  clusterLeadName: string | null;
  clusterLeadPhone: string | null;
  vicharanSant: string | null;
  orderDate: string | null;
  shippedDate: string | null;
  shippedId: number | null;
  trackingNumber: string | null;
  receivedClusterDate: string | null;
  verified: string | null;
  eboxes: number | null;
  iboxes: number | null;
  centerSummary: CenterSummary[];
  id?: number;
  etotal?: number;
  itotal?: number;
  total?: number;
  balL1?: number;
  balL2?: number;
  balL3?: number;
  balL4?: number;
  balL5?: number;
  balL6?: number;
  balikaL1?: number;
  balikaL2?: number;
  balikaL3?: number;
  balikaL4?: number;
  balikaL5?: number;
  balikaL6?: number;
}

export interface Karyakar {
  userId: number;
  displayName: string;
  mail: string;
  bkId: string;
  department?: string | null;
  bapsMail?: string | null;
  primarySeva?: string | null;
  secondarySeva?: string | null;
  centerId: number;
  centerCode?: string | null;
  centerName: string;
  regionId: number;
  regionCode?: string | null;
  regionName: string;
  roleNames: string[] | null;
  clusterId?: number | null;
  classNames?: string[] | null;
  jobTitle?: string;
  tgdistibuted?: string;
  tgDistributedBy?: string;
  tgDistributedDate?: string;
  lastLoggedInAt?: string | null;
}

export interface CenterSchedule {
  scheduleId: number;
  centerId: number;
  dayOfWeek: string;
  startTime: string; // "HH:mm"
  endTime: string;   // "HH:mm"
  yearId: number;
}

export interface ClassSchedule {
  scheduleId: number;
  teamId: number;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  yearId: number;
  notes?: string | null;
}

export interface ClassEffectiveSchedule {
  teamId: number;
  displayName: string;
  dayOfWeek: string | null;
  startTime: string | null;
  endTime: string | null;
  hasOverride: boolean;
  notes?: string | null;
}

export interface HW {
  hw: string;
  points: number;
}

export interface Grades {
  fallAttendance: number;
  springAttendance: number;
  fallHw: HW[];
  springHw: HW[];
  fallHwTotal: number;
  springHwTotal: number;
  quiz1: number;
  quiz2: number;
  quiz3: number;
  quiz4: number;
  fallOral: number;
  fallWritten: number;
  springOral: number;
  springWritten: number;
  fallTotal: number;
  springTotal: number;
  total: number;
}

export interface CategorizedStudents {
  students: TeamStudent[];
  teachers: TeamStudent[];
  gcs: TeamStudent[];
  rgcs: TeamStudent[];
}

export interface ClassInfo {
  department: string;
  region: string;
  center: string;
  level: string;
}

export interface GradingReportData {
  department: string;
  region: Region;
  center: Center;
  appearedInFinal: string;
  result: string;
  totalStudents: number;
}

export interface GradingReportTableRow {
  department: string;
  centerName: string;
  regionName: string;
  invited: number;
  appeared: number;
  passed: number;
  currentPassedPercent: string;
  lastPassedPercent: string;
}

export interface RegistrationReportData {
  department: string;
  region: Region;
  center: Center;
  status: string;
  totalStudents: number;
  phase: 'Phase-1' | 'Phase-2' | 'Phase-3' | null;
  batch: string | null;
  registrationType: string | null;
}

export interface RegistrationReportTableRow {
  centerName: string;
  department: string;
  registered: number;
  pendingLiability: number;
  invited: number;
  total: number;
  lastYear: number;
  comparisonPercent: string;
  newRegistrations: number;
  existingRegistrations: number;
}

export interface RegistrationByPhaseTableRow {
  regionName: string;
  phase1: number;
  phase2: number;
  phase3: number;
  total: number;
  phase1New: number;
  phase1Existing: number;
  phase2New: number;
  phase2Existing: number;
  phase3New: number;
  phase3Existing: number;
  totalNew: number;
  totalExisting: number;
  lastYearTotal?: number;
}

export interface PieChartData {
  id: string;
  label: string;
  value: number;
}

export interface PieChartProps {
  chartData: PieChartData[];
}

export interface StudentRecordForClass {
  BKID: number;
  Name: string;
  Center: string;
  Qz1: number;
  Qz2: number;
  Orl1: number;
  FTExam: number;
  Qz3: number;
  Qz4: number;
  QRL2: number;
  STExam: number;
  FTTotal: number;
  STTotal: number;
  Total: number;
  Percent: string;
}

export interface GradeReport {
  department: string;
  region: Region;
  center: Center;
  teamId: number;
  team: string;
  level: string;
  user: { userId: number; userName: string; bkId: string };
  grades: Grades;
}

export interface PagedUsersResponse {
  content: GcUser[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface BkRole {
  roleId: number;
  roleName: string;
  roleDescription?: string;
}

export interface AppSetting {
  settingsId: number;
  settingsCategoryId: number;
  settingsCategoryName: string;
  settingsName: string;
  settingsValue: string;
}

export interface CalendarYear {
  yearId: number;
  calendarYear: string;
}

export interface StudentGrades {
  center: Center;
  department: string;
  grades: Grades;
  level: string;
  region: Region;
  team: string;
  teamId: number;
  user: UserDetails;
}
