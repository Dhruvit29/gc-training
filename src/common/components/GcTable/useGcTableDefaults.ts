import { useMemo } from 'react';
import { useMediaQuery, useTheme } from '@mui/material';
import type { MRT_RowData, MRT_TableOptions } from 'material-react-table';

// ---------------------------------------------------------------------------
// Column responsive-hide helper
// ---------------------------------------------------------------------------

/**
 * Keys that should be hidden on mobile.  Consumers pass the keys they want
 * hidden and this hook merges them with any explicit `columnVisibility`
 * the consumer already set.
 */
export type HideOnMobile<T extends MRT_RowData> = (keyof T | string)[];

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export interface UseGcTableDefaultsOptions<T extends MRT_RowData> {
  /** Column keys to auto-hide when viewport is below `md` breakpoint. */
  hideOnMobile?: HideOnMobile<T>;
  /** Maximum height for the scrollable table container.  Default `'55vh'`. */
  maxHeight?: string | number;
  /** Whether to show pagination.  Default `true`. */
  enablePagination?: boolean;
}

/**
 * Returns a partial `MRT_TableOptions` object containing all the shared
 * defaults used across every table in the app.
 *
 * Consumers spread this into their `useMaterialReactTable` call **before**
 * their own overrides so they can still customise anything.
 *
 * ```ts
 * const defaults = useGcTableDefaults<MyRow>({ hideOnMobile: ['department'] });
 * const table = useMaterialReactTable({ ...defaults, columns, data, ... });
 * ```
 */
export const useGcTableDefaults = <T extends MRT_RowData>(
  opts: UseGcTableDefaultsOptions<T> = {}
): Partial<MRT_TableOptions<T>> => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const maxHeight = opts.maxHeight ?? '55vh';
  const enablePagination = opts.enablePagination ?? true;

  // Build responsive column visibility map
  const mobileHiddenCols = useMemo(() => {
    if (!isMobile || !opts.hideOnMobile?.length) return {};
    return Object.fromEntries(opts.hideOnMobile.map((key) => [key, false]));
  }, [isMobile, opts.hideOnMobile]);

  return useMemo<Partial<MRT_TableOptions<T>>>(
    () => ({
      // ── Feature toggles ────────────────────────────────────────────────
      enableDensityToggle: false,
      enableStickyHeader: true,
      enableStickyFooter: true,
      enableColumnPinning: true,
      enableFacetedValues: true,
      enablePagination,

      // ── Initial state ──────────────────────────────────────────────────
      initialState: {
        density: 'compact',
        showGlobalFilter: true,
        columnVisibility: mobileHiddenCols,
      },

      // ── Head row styling ───────────────────────────────────────────────
      muiTableHeadRowProps: {
        sx: {
          backgroundColor: '#e3e3e3',
          fontSize: isMobile ? '0.85rem' : undefined,
        },
      },

      // ── Body / cell sizing on mobile ───────────────────────────────────
      muiTableHeadCellProps: {
        sx: {
          fontSize: isMobile ? '0.82rem' : undefined,
          padding: isMobile ? '6px 8px' : undefined,
        },
      },
      muiTableBodyCellProps: {
        sx: {
          fontSize: isMobile ? '0.82rem' : undefined,
          padding: isMobile ? '6px 8px' : undefined,
        },
      },

      // ── Toolbar stacking on small screens ──────────────────────────────
      muiTopToolbarProps: {
        sx: {
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'stretch' : 'center',
          gap: 1,
        },
      },

      // ── Alternating row colours ────────────────────────────────────────
      muiTableBodyRowProps: ({ row }: { row: { index: number } }) => ({
        sx: {
          backgroundColor: row.index % 2 === 0 ? '#ffffff' : '#f5f5f5',
        },
      }),

      // ── Scrollable container with momentum scroll on mobile ────────────
      muiTableContainerProps: {
        sx: {
          width: '100%',
          maxHeight,
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
        },
      },

      // ── Pagination defaults ────────────────────────────────────────────
      ...(enablePagination && {
        paginationDisplayMode: 'pages' as const,
        muiPaginationProps: {
          color: 'primary' as const,
          shape: 'rounded' as const,
          variant: 'outlined' as const,
          showRowsPerPage: !isMobile,
          showFirstButton: false,
          showLastButton: false,
          siblingCount: isMobile ? 0 : 1,
          boundaryCount: 1,
        },
      }),
    }),
    [enablePagination, isMobile, maxHeight, mobileHiddenCols]
  );
};

