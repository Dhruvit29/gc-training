import React, { useState } from 'react';
import { Box, IconButton, useMediaQuery, useTheme } from '@mui/material';
import {
  MaterialReactTable,
  MRT_ColumnDef,
  MRT_GlobalFilterTextField,
  MRT_RowData,
  MRT_ShowHideColumnsButton,
  MRT_TableOptions,
  MRT_ToggleFiltersButton,
  MRT_ToggleFullScreenButton,
  useMaterialReactTable,
} from 'material-react-table';
import { useGcTableDefaults, UseGcTableDefaultsOptions } from './useGcTableDefaults';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GcTableProps<T extends MRT_RowData> extends UseGcTableDefaultsOptions<T> {
  /** Column definitions — identical to MRT `MRT_ColumnDef<T>[]`. */
  columns: MRT_ColumnDef<T>[];
  /** Row data. */
  data: T[];
  /** Loading state — shows skeleton rows when true. */
  loading?: boolean;
  /**
   * Extra toolbar actions rendered to the right of the built-in search /
   * filter / column toggle buttons.
   *
   * Receives the table instance so you can build export buttons, etc.
   */
  toolbarActions?: (table: ReturnType<typeof useMaterialReactTable<T>>) => React.ReactNode;
  /** Optional detail panel rendered below each row. */
  renderDetailPanel?: MRT_TableOptions<T>['renderDetailPanel'];
  /** Enable row selection checkboxes. */
  enableRowSelection?: MRT_TableOptions<T>['enableRowSelection'];
  /**
   * Called whenever pagination changes — useful for server-side pagination.
   * GcTable's internal pagination state is still updated; this fires in addition.
   */
  onPaginationChange?: MRT_TableOptions<T>['onPaginationChange'];
  /**
   * Any additional MRT options to merge.  These are applied **after** the
   * shared defaults, so they win on conflict.
   */
  tableOptions?: Partial<MRT_TableOptions<T>>;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * Shared table component used across the app.
 *
 * Wraps `MaterialReactTable` with:
 *  - consistent compact styling, alternating row colours, sticky headers
 *  - a responsive toolbar that collapses gracefully on mobile
 *  - automatic column-hiding on mobile via `hideOnMobile`
 *  - pagination defaults (pages mode, rounded)
 *  - row count in the bottom toolbar
 *
 * All defaults can be overridden via the `tableOptions` prop.
 */
const GcTable = <T extends MRT_RowData>({
  columns,
  data,
  loading = false,
  hideOnMobile,
  maxHeight,
  enablePagination,
  toolbarActions,
  renderDetailPanel,
  enableRowSelection,
  onPaginationChange,
  tableOptions,
}: GcTableProps<T>) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });

  const defaults = useGcTableDefaults<T>({ hideOnMobile, maxHeight, enablePagination });

  const table = useMaterialReactTable<T>({
    // 1. Shared defaults
    ...defaults,

    // 2. Required props
    columns,
    data,

    // 3. Explicit pass-through props (before consumer overrides)
    ...(renderDetailPanel !== undefined && { renderDetailPanel }),
    ...(enableRowSelection !== undefined && { enableRowSelection }),

    // 4. Responsive top toolbar
    renderTopToolbar: ({ table }) => (
      <Box
        sx={{
          display: 'flex',
          gap: 0.5,
          p: 1,
          justifyContent: 'flex-end',
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center', flex: isMobile ? 1 : undefined }}>
          <MRT_GlobalFilterTextField table={table} />
          {!isMobile && <MRT_ToggleFiltersButton table={table} />}
          <MRT_ShowHideColumnsButton table={table} />
          {!isMobile && <MRT_ToggleFullScreenButton table={table} />}
        </Box>
        {toolbarActions && (
          <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
            {toolbarActions(table as ReturnType<typeof useMaterialReactTable<T>>)}
          </Box>
        )}
      </Box>
    ),

    // 5. Row count in the bottom toolbar
    renderBottomToolbarCustomActions: ({ table }) => (
      <Box sx={{ fontSize: '0.75rem', color: 'text.secondary', pl: 1 }}>
        {table.getPrePaginationRowModel().rows.length} rows
      </Box>
    ),

    // 6. Consumer overrides win last
    ...tableOptions,

    // 7. Always preserve isLoading + pagination after consumer overrides
    initialState: {
      ...defaults.initialState,
      ...tableOptions?.initialState,
      columnVisibility: {
        ...defaults.initialState?.columnVisibility,
        ...tableOptions?.initialState?.columnVisibility,
      },
    },
    state: {
      isLoading: loading,
      pagination,
      ...tableOptions?.state,
    },
    onPaginationChange: (updater) => {
      setPagination(updater);
      onPaginationChange?.(updater);
    },
  } as MRT_TableOptions<T>);

  return <MaterialReactTable table={table} />;
};

export default GcTable;

