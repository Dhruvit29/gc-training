import { styled } from '@mui/material/styles';
import { Typography } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';

/* ── sx helpers (for MUI components that accept `sx`) ────────────────────── */

export const reportContainerSx: SxProps<Theme> = {
  width: '100%',
  height: '73vh',
  p: '10px',
  m: 1,
  overflow: 'auto',
};

export const comparisonGridSx: SxProps<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
};

/* ── Styled components (for native HTML elements) ────────────────────────── */

export const SummaryTable = styled('table')(({ theme }) => ({
  width: '98%',
  borderCollapse: 'separate',
  tableLayout: 'fixed',
  backgroundColor: '#f5f5f5',
  border: '2px solid #ccc',
  borderRadius: 20,
  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
  marginBottom: theme.spacing(1),
}));

export const SummaryTableHeader = styled('th')({
  textAlign: 'center',
  padding: '8px',
  width: '50%',
});

export const SummaryTableRow = styled('td')({
  padding: '8px',
  textAlign: 'center',
  borderTop: '1px solid #ccc',
  width: '50%',
});

export const ChartTitle = styled(Typography)(({ theme }) => ({
  textAlign: 'center',
  fontWeight: 'bold',
  borderTop: '2px solid #ccc',
  padding: theme.spacing(1),
  paddingTop: 10,
}));

export const ChartSubTitle = styled(Typography)({
  textAlign: 'center',
  fontWeight: 'normal',
  fontStyle: 'italic',
  fontSize: '30px',
});
