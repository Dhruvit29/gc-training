import dayjs from 'dayjs';
import { TicketDetails } from '../types/ticket';

// ---------------------------------------------------------------------------
// Class export
// ---------------------------------------------------------------------------

export interface ClassExportRow {
  className: string;
  department: string;
  region: string;
  center: string;
  level: string;
  scheduleDay: string;
  startTime: string;
  endTime: string;
  scheduleType: string;
  notes: string;
}

export const exportClassesToCSV = (rows: ClassExportRow[], filename = 'classes.csv'): void => {
  const headers = [
    'Class Name',
    'Department',
    'Region',
    'Center',
    'Level',
    'Schedule Day',
    'Start Time',
    'End Time',
    'Schedule Type',
    'Notes',
  ];

  const escape = (value: string | null | undefined): string => {
    const str = String(value ?? '');
    return `"${str.replace(/"/g, '""')}"`;
  };

  const csvRows = rows.map((r) => [
    escape(r.className),
    escape(r.department),
    escape(r.region),
    escape(r.center),
    escape(r.level),
    escape(r.scheduleDay),
    escape(r.startTime),
    escape(r.endTime),
    escape(r.scheduleType),
    escape(r.notes),
  ]);

  const csvContent = [headers.map(escape), ...csvRows]
    .map((row) => row.join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Exports an array of tickets to a CSV file and triggers a browser download.
 * Uses the currently filtered/displayed ticket list so what the user sees is
 * exactly what gets exported.
 */
export const exportTicketsToCSV = (tickets: TicketDetails[], filename = 'tickets.csv'): void => {
  const headers = [
    'Ticket #',
    'Title',
    'Topic',
    'Sub Topic',
    'Type',
    'Status',
    'Priority',
    'Department',
    'Assignee',
    'Requester',
    'Created Date',
    'Due Date',
  ];

  const escape = (value: string | number | null | undefined): string => {
    const str = String(value ?? '');
    return `"${str.replace(/"/g, '""')}"`;
  };

  const rows = tickets.map((t) => [
    escape(t.ticketNumber || t.ticketId),
    escape(t.title),
    escape(t.topicName),
    escape(t.subTopicName),
    escape(t.typeName ?? t.type),
    escape(t.statusName ?? t.status),
    escape(t.priorityName ?? t.priority),
    escape(t.department),
    escape(t.assigneeName ?? 'Unassigned'),
    escape(t.requesterName),
    escape(t.createdDate ? dayjs(t.createdDate).format('DD MMM YYYY') : ''),
    escape(t.dueDate ? dayjs(t.dueDate).format('DD MMM YYYY') : ''),
  ]);

  const csvContent = [headers.map(escape), ...rows]
    .map((row) => row.join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
