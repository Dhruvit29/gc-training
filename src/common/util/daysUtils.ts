import dayjs from 'dayjs';

// export const getWeeks = (num) => {
//     let weeks: string[];
//     let numberToStart = num - 2;
//     if (num === 0 || num === 1) numberToStart = 1;
//     if (num === 2) numberToStart = num - 1;

//     for (let i = numberToStart; i <= num + 1; i++) {
//       weeks.push(`W${i}`);
//     }

//     return weeks;
// };

export const getMinDate = (classDate) => {
  if (classDate) {
    const minDate = new Date(classDate);
    minDate.setDate(minDate.getDate() - 15);
    return dayjs(minDate);
  }
};

export const isWeekDay = (date) => {
  const day = new Date(date).getDay();
  return day !== 0 && day !== 6;
};

export const getClassAttendanceProgress = (total, present, absent, other) => {
  return (
    ((parseInt(present) + parseInt(absent) + parseInt(other)) * 100) /
    parseInt(total)
  );
};

export const isConsecutiveWeek = (selectedWeeks, optionWeek) => {
  if (
    selectedWeeks.length === 0 ||
    (selectedWeeks.length === 2 &&
      selectedWeeks.findIndex((s) => s === optionWeek) > -1)
  )
    return true;
  if (
    selectedWeeks.length === 2 &&
    selectedWeeks.findIndex((s) => s !== optionWeek) > -1
  )
    return false;
  const selectedWeekNumber = selectedWeeks[0].substring(1, 3);
  const optionWeekNumber = optionWeek.substring(1, 3);
  const weekDifference = selectedWeekNumber - optionWeekNumber;
  return weekDifference === 1 || weekDifference === -1;
};

/**
 * Formats a "HH:mm" time string to a locale-aware "10:00 AM" string.
 */
export const formatScheduleTime = (time: string | null | undefined): string => {
  if (!time) return '—';
  const [hoursStr, minutesStr] = time.split(':');
  const date = new Date();
  date.setHours(Number(hoursStr), Number(minutesStr), 0, 0);
  return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
};

/**
 * Returns a human-friendly relative time string (e.g. "2 days ago", "just now").
 * Falls back to the absolute date string if the value is falsy.
 */
export const formatRelativeTime = (isoString: string | null | undefined): string => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return '—';
  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr === 1 ? '' : 's'} ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay} day${diffDay === 1 ? '' : 's'} ago`;
  const diffMonth = Math.floor(diffDay / 30);
  if (diffMonth < 12) return `${diffMonth} month${diffMonth === 1 ? '' : 's'} ago`;
  const diffYear = Math.floor(diffMonth / 12);
  return `${diffYear} year${diffYear === 1 ? '' : 's'} ago`;
};

/**
 * Formats an ISO string to a readable absolute date/time string in local timezone.
 */
export const formatAbsoluteDateTime = (isoString: string | null | undefined): string => {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
};

export const formatDateWithLocalTimezone = (localDateStr: string): string => {
  const localDate = new Date(`${localDateStr}T00:00:00`);
  const offset = -localDate.getTimezoneOffset(); 

  const sign = offset >= 0 ? "+" : "-";
  const absOffset = Math.abs(offset);
  const hours = String(Math.floor(absOffset / 60)).padStart(2, "0");
  const minutes = String(absOffset % 60).padStart(2, "0");

  return `${localDateStr}T00:00:00${sign}${hours}:${minutes}`;
};