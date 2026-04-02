import type { MRT_ColumnDef, MRT_RowData } from 'material-react-table';

/**
 * Generic CSV exporter for MRT filtered rows.
 *
 * ```ts
 * exportToCsv(table.getFilteredRowModel().rows, columns, 'Grades');
 * ```
 */
export const exportToCsv = <T extends MRT_RowData>(
  rows: { original: T }[],
  columns: MRT_ColumnDef<T>[],
  filenamePrefix: string
): void => {
  const exportable = columns.filter((col) => !!col.accessorKey);

  const headers = exportable.map((col) => col.header).join(',');

  const getNestedValue = (obj: unknown, path: string): unknown =>
    path.split('.').reduce((acc: any, part) => acc?.[part], obj);

  const dataRows = rows.map(({ original: row }) =>
    exportable
      .map((col) => {
        const val = getNestedValue(row, col.accessorKey as string);
        let safe = val ?? '';
        if (typeof safe === 'string') {
          safe = safe.replace(/"/g, '""').replace(/\n/g, ' ');
          return `"${safe}"`;
        }
        return safe;
      })
      .join(',')
  );

  const csvContent = [headers, ...dataRows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const timestamp = new Date()
    .toISOString()
    .slice(0, 16)
    .replace('T', ' ')
    .replace(':', '-');

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${filenamePrefix}_${timestamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

