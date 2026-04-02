import { Box, Typography, useTheme } from '@mui/material';
import { useEffect, useState } from 'react';

const Speedometer: React.FC<{
  label: string;
  value: number;
  vRadius?: number;
}> = ({ label, value, vRadius }) => {
  const theme = useTheme();
  const radius = vRadius || 60;
  const strokeWidth = 12;
  const width = radius * 2 + strokeWidth * 2;
  const height = radius + strokeWidth * 2 + 10;
  const centerX = width / 2;
  const centerY = radius + strokeWidth;

  const circumference = Math.PI * radius;

  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    let start = animatedValue;
    const end = value;
    const duration = 800;
    const increment = (end - start) / (duration / 16);

    const animate = () => {
      start += increment;
      if ((increment > 0 && start < end) || (increment < 0 && start > end)) {
        setAnimatedValue(start);
        requestAnimationFrame(animate);
      } else {
        setAnimatedValue(end);
      }
    };
    animate();
  }, [value]);

  const offset = circumference * (1 - animatedValue / 100);

  const needleAngle = Math.PI * (1 - animatedValue / 100);
  const needleLength = radius - 10;

  const tipX = centerX + needleLength * Math.cos(needleAngle);
  const tipY = centerY - needleLength * Math.sin(needleAngle);
  const baseLeftX = centerX - 5 * Math.sin(needleAngle);
  const baseLeftY = centerY - 5 * Math.cos(needleAngle);
  const baseRightX = centerX + 5 * Math.sin(needleAngle);
  const baseRightY = centerY + 5 * Math.cos(needleAngle);

  return (
    <Box textAlign="center">
      <svg width={width} height={height}>
        <path
          d={`M ${centerX - radius},${centerY} A ${radius},${radius} 0 0 1 ${centerX + radius},${centerY}`}
          fill="none"
          stroke="#e0e0e0"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        <path
          d={`M ${centerX - radius},${centerY} A ${radius},${radius} 0 0 1 ${centerX + radius},${centerY}`}
          fill="none"
          stroke={theme.palette.tertiary?.main || '#2196f3'}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
        <polygon
          points={`${tipX},${tipY} ${baseLeftX},${baseLeftY} ${baseRightX},${baseRightY}`}
          fill={theme.palette.warning?.main || '#ffaa17'}
        />
        <circle cx={centerX} cy={centerY} r={5} fill={theme.palette.warning?.main || '#ffaa17'} />
      </svg>
      <Typography variant="body2">{label}</Typography>
      <Box fontWeight="bold" sx={{ mt: 0.5 }}>
        {Math.round(animatedValue)}%
      </Box>
    </Box>
  );
};

export default Speedometer;
