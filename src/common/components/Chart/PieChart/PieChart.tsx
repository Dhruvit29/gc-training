import React from 'react';
import { ResponsivePie, ComputedDatum, PieTooltipProps } from '@nivo/pie';
import { PieChartData } from '../../../types/types';
import { useTheme } from '@mui/material/styles';

type PieChartProps = {
  chartData: PieChartData[];
  abbreviationMap?: Record<string, string>;
  onSliceClick?: (filters: Record<string, any>) => void;
  filterKey?: string;
  tooltip?: (props: PieTooltipProps<PieChartData>) => React.ReactElement | null;
  arcLabel?: (datum: ComputedDatum<PieChartData>) => string;
  colors?: Record<string, string>;
  centerText?: string | number;
  showCenterText?: boolean;
};

const PieChart: React.FC<PieChartProps> = ({
  chartData,
  abbreviationMap = {},
  onSliceClick,
  filterKey,
  tooltip,
  arcLabel,
  colors = {},
  showCenterText,
  centerText,
}) => {
  const theme = useTheme();
  const totalValue = chartData.reduce((acc, curr) => acc + curr.value, 0);
  const shouldShowCenterText = showCenterText ?? true;
  const centerDisplayValue = centerText ?? totalValue;
  const defaultArcLabel = (datum: ComputedDatum<PieChartData>) => {
    return `${datum.value}`;
  };
  const defaultTooltip = ({ datum }: PieTooltipProps<PieChartData>) => {
    const total = chartData.reduce((acc, cur) => acc + cur.value, 0);
    const percent = total > 0 ? ((datum.value / total) * 100).toFixed(1) : '0';
    return (
      <div
        style={{
          background: theme.palette.background.paper,
          padding: '10px 14px',
          border: `2px solid ${datum.color}`,
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          color: theme.palette.text.primary,
          fontSize: '14px',
          fontFamily: 'Arial, sans-serif',
          minWidth: 'auto',
        }}
      >
        <div style={{ marginBottom: '6px', fontWeight: 600 }}>
          {datum.label}
        </div>
        <div>
          <strong>{percent}%</strong>
        </div>
      </div>
    );
  };

  return (
    <div style={{ height: '400px', position: 'relative' }}>
      <ResponsivePie
        data={chartData}
        margin={{ top: 50, bottom: 50, left: 60, right: 60 }}
        innerRadius={0.3}
        padAngle={0.6}
        cornerRadius={2}
        activeOuterRadiusOffset={10}
        arcLinkLabelsSkipAngle={10}
        arcLinkLabelsTextColor={theme.palette.text.secondary}
        arcLinkLabelsThickness={2}
        arcLinkLabelsColor={{ from: 'color' }}
        arcLinkLabelsDiagonalLength={10}
        arcLinkLabelsStraightLength={15}
        arcLinkLabelsOffset={1}
        arcLabelsSkipAngle={5}
        arcLabelsTextColor={{ from: 'color', modifiers: [['darker', 2]] }}
        arcLinkLabel={(d) => String(abbreviationMap[d.label] || d.label)}
        colors={
          colors && Object.keys(colors).length
            ? (datum) => colors[datum.id as string] ?? theme.palette.divider
            : undefined
        }
        theme={{
          labels: {
            text: {
              fontSize: 12,
              fontWeight: 700,
              fill: theme.palette.text.primary,
            },
          },
        }}
        arcLabel={arcLabel ?? defaultArcLabel}
        onClick={(datum) => {
          if (onSliceClick && filterKey) {
            onSliceClick({ [filterKey]: datum.label });
          }
        }}
        tooltip={tooltip ?? defaultTooltip}
      />
      {showCenterText !== undefined ? (
        showCenterText && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontSize: '1rem',
              fontWeight: 'bold',
              color: theme.palette.text.primary,
              textAlign: 'center',
              pointerEvents: 'none',
              lineHeight: 1.2,
            }}
          >
            {centerText}
          </div>
        )
      ) : (
        <div
          style={{
            position: 'absolute',
            top: '47%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: '1rem',
            fontWeight: 'bold',
            color: theme.palette.text.primary,
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <br />
          {totalValue}
        </div>
      )}
    </div>
  );
};

export default PieChart;
