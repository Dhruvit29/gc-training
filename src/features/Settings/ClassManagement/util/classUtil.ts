import { CategorizedStudents, Center, ClassInfo, Karyakar, Region, Team, TeamStudent } from '../../../../common/types/types';

export const getMembers = (
  kayakars: Karyakar[],
  roleName: string,
  teamName: string
) => {
  const department = teamName?.startsWith('e') ? 'Bal' : 'Balika';
  return kayakars
    .filter(
      (k) => k.department === department && k.roleNames?.includes(roleName)
    )
    .map((member) => ({
      userId: member.userId,
      displayName: member.displayName,
      bkId: member.bkId,
      mail: member.bapsMail,
      center: member.centerName,
    }));
};


/**
 * Parse a GA class name into structured ClassInfo.
 * Expected format (at minimum): DEPT.REGION.CENTER.LEVEL...
 */
export const parseClassName = (
    className: string,
    regions: Region[] = [],
    centers: Center[] = []
): ClassInfo | null => {
  if (!className) return null;
  const parts = className.split('.');
  if (parts.length < 4) return null;

  const [departmentCode, regionCode, centerCode, levelCode] = parts;

  const department = departmentCode.startsWith('i')
      ? 'Balika'
      : departmentCode.startsWith('e')
          ? 'Bal'
          : 'Unknown';

  const region = regions.find((r) => r.code === regionCode);
  const regionName = region ? region.regionName : regionCode;

  const center = centers.find((c) => c.code === centerCode);
  const centerName = center ? center.centerName : centerCode;

  const levelMatch = levelCode.match(/L(\d+)/);
  const level = levelMatch ? `Level ${levelMatch[1]}` : levelCode;

  return {
    department,
    region: regionName,
    center: centerName,
    level,
  };
};

/**
 * Categorize students by their roles for display in expandable sections.
 */
export const categorizeStudents = (
    students: TeamStudent[] | null
): CategorizedStudents => {
  if (!students) return { students: [], teachers: [], gcs: [], rgcs: [] };

  const categorized: CategorizedStudents = {
    students: [],
    teachers: [],
    gcs: [],
    rgcs: [],
  };

  students.forEach((student) => {
    const roleNames = student.roleNames || [];
    const jobTitle = student.jobTitle || '';

    if (roleNames.includes('rgc')) {
      categorized.rgcs.push(student);
    } else if (roleNames.includes('gc')) {
      categorized.gcs.push(student);
    } else if (roleNames.includes('gk')) {
      categorized.teachers.push(student);
    } else if (jobTitle.endsWith('Bal') || jobTitle.endsWith('Balika')) {
      categorized.students.push(student);
    } else {
      categorized.students.push(student);
    }
  });

  return categorized;
};

/**
 * Derive the region name for a team from its displayName and known regions.
 */
export const getRegionNameForTeam = (
    team: Team,
    regions: Region[] = []
): string => {
  const parts = team.displayName.split('.');
  if (parts.length < 2) return 'Other';
  const regionCode = parts[1];
  const regionMatch = regions.find((r) => r.code === regionCode);
  return regionMatch?.regionName || regionCode || 'Other';
};

/**
 * Derive a region color given a group label (region name or code) and known regions + map.
 */
export const getRegionColorForGroup = (
    groupLabel: string,
    regions: Region[] = [],
    regionColorMap: Record<string, string> = {}
): string => {
  const match = regions.find(
      (r) => r.regionName === groupLabel || r.code === groupLabel
  );
  if (match && match.code && regionColorMap[match.code]) {
    return regionColorMap[match.code];
  }
  return '#9e9e9e';
};


