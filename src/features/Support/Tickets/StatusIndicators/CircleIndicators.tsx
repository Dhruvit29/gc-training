import React from 'react';
import { Box, Typography } from '@mui/material';

export interface CircleIndicatorsProps {
  newCount: number;
  openCount: number;
  closedCount: number;
}

interface IndicatorConfig {
  label: string;
  count: number;
  bg: string;
  border: string;
  text: string;
}

const INDICATORS: Omit<IndicatorConfig, 'count'>[] = [
  {
    label: 'New',
    bg: 'rgba(33, 150, 243, 0.12)',
    border: 'rgba(33, 150, 243, 0.4)',
    text: '#1565c0',
  },
  {
    label: 'Open',
    bg: 'rgba(255, 152, 0, 0.12)',
    border: 'rgba(255, 152, 0, 0.4)',
    text: '#ef6c00',
  },
  {
    label: 'Closed',
    bg: 'rgba(76, 175, 80, 0.12)',
    border: 'rgba(76, 175, 80, 0.4)',
    text: '#2e7d32',
  },
];

const CircleIndicator: React.FC<IndicatorConfig> = ({
  label,
  count,
  bg,
  border,
  text,
}) => (
  <Box display="flex" flexDirection="column" alignItems="center" gap={0.5}>
    <Box
      sx={{
        width: 64,
        height: 64,
        borderRadius: '50%',
        backgroundColor: bg,
        border: `2px solid ${border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Typography variant="h6" fontWeight={700} sx={{ color: text }}>
        {count}
      </Typography>
    </Box>
    <Typography variant="caption" fontWeight={600} color="text.secondary">
      {label}
    </Typography>
  </Box>
);

const CircleIndicators: React.FC<CircleIndicatorsProps> = ({
  newCount,
  openCount,
  closedCount,
}) => {
  const counts = [newCount, openCount, closedCount];

  return (
    <Box
      display="flex"
      justifyContent="center"
      gap={4}
      flexWrap="wrap"
      sx={{ py: 1 }}
    >
      {INDICATORS.map((config, i) => (
        <CircleIndicator key={config.label} {...config} count={counts[i]} />
      ))}
    </Box>
  );
};

export default CircleIndicators;
