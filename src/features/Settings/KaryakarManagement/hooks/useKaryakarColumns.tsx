import { useMemo } from 'react';
import { Box, Chip, Tooltip, Typography } from '@mui/material';
import { MRT_ColumnDef } from 'material-react-table';
import { BkRole, Cluster, Karyakar, Region } from '../../../../common/types/types';
import { getClusterNameByClusterId } from '../util/userManagementUtils';
import { formatAbsoluteDateTime, formatRelativeTime } from '../../../../common/util/daysUtils';

interface UseKaryakarColumnsProps {
  validationErrors: Record<string, string | undefined>;
  setValidationErrors: React.Dispatch<React.SetStateAction<Record<string, string | undefined>>>;
  regions: Region[];
  availableRoles: BkRole[];
  clusters: Cluster[];
  karyakars: Karyakar[];
}

export const useKaryakarColumns = ({
  validationErrors,
  setValidationErrors,
  regions,
  availableRoles,
  clusters,
  karyakars,
}: UseKaryakarColumnsProps): MRT_ColumnDef<Karyakar>[] =>
  useMemo<MRT_ColumnDef<Karyakar>[]>(
    () => [
      {
        accessorKey: 'userId',
        header: 'User Id',
        enableEditing: false,
      },
      {
        accessorKey: 'bkId',
        header: 'BK Id',
        size: 90,
        maxSize: 110,
        enableEditing: false,
      },
      {
        accessorKey: 'displayName',
        header: 'Name',
        enableEditing: false,
      },
      {
        accessorKey: 'bapsMail',
        header: 'BAPS Email',
        enableEditing: false,
        filterFn: 'startsWith',
        muiEditTextFieldProps: {
          type: 'email',
          required: true,
          error: !!validationErrors?.mail,
          helperText: validationErrors?.mail,
          onFocus: () =>
            setValidationErrors((prev) => ({ ...prev, mail: undefined })),
        },
      },
      {
        accessorKey: 'centerName',
        header: 'Center',
        maxSize: 40,
        filterVariant: 'autocomplete',
        filterFn: 'startsWith',
        muiEditTextFieldProps: {
          required: true,
          error: !!validationErrors?.centerName,
          helperText: validationErrors?.centerName,
          onFocus: () =>
            setValidationErrors((prev) => ({ ...prev, centerName: undefined })),
        },
      },
      {
        accessorKey: 'regionName',
        header: 'Region',
        maxSize: 20,
        filterVariant: 'select',
        filterSelectOptions: regions.map((r) => r.regionName),
        muiEditTextFieldProps: {
          required: true,
          error: !!validationErrors?.regionName,
          helperText: validationErrors?.regionName,
          onFocus: () =>
            setValidationErrors((prev) => ({ ...prev, regionName: undefined })),
        },
      },
      {
        accessorKey: 'roleNames',
        header: 'Roles',
        maxSize: 20,
        filterVariant: 'multi-select',
        filterSelectOptions: availableRoles.map((r) => r.roleName),
        Cell: ({ cell }) => {
          const roleList = cell.getValue<string[]>();
          if (!roleList || roleList.length === 0) return <span>—</span>;
          return (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {roleList.slice(0, 3).map((role) => (
                <Chip key={role} variant="outlined" color="warning" label={role} size="small" />
              ))}
              {roleList.length > 3 && (
                <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
                  +{roleList.length - 3}
                </Typography>
              )}
            </Box>
          );
        },
      },
      {
        accessorKey: 'classNames',
        header: 'Classes',
        enableEditing: false,
        Cell: ({ cell }) => {
          const classList = cell.getValue<string[]>();
          if (!classList || classList.length === 0) return <span>—</span>;
          return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Chip variant="outlined" color="primary" label={classList[0]} size="small" />
              {classList.length > 1 && (
                <Typography variant="caption" color="text.secondary">
                  +{classList.length - 1}
                </Typography>
              )}
            </Box>
          );
        },
      },
      {
        accessorKey: 'cluster',
        header: 'Cluster',
        Cell: ({ row }) =>
          row.original.clusterId
            ? (getClusterNameByClusterId(clusters, row.original.clusterId) ?? '')
            : '',
      },
      {
        accessorKey: 'primarySeva',
        header: 'Primary Seva',
        maxSize: 80,
      },
      {
        accessorKey: 'secondarySeva',
        header: 'Secondary Seva',
        maxSize: 80,
      },
      {
        accessorKey: 'department',
        header: 'Wing',
        maxSize: 30,
        filterVariant: 'multi-select',
        filterFn: 'equals',
      },
      {
        accessorKey: 'lastLoggedInAt',
        header: 'Last Login',
        enableEditing: false,
        Cell: ({ cell }) => {
          const val = cell.getValue<string | null>();
          if (!val) return <span>—</span>;
          return (
            <Tooltip title={formatAbsoluteDateTime(val)} arrow placement="top">
              <span>{formatRelativeTime(val)}</span>
            </Tooltip>
          );
        },
      },
    ],
    [validationErrors, karyakars, regions, availableRoles, clusters]
  );
