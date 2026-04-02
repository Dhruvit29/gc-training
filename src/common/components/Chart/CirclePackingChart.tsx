import React from 'react';
import { ResponsiveCirclePacking, ComputedDatum } from '@nivo/circle-packing';
import { useTheme } from '@mui/material/styles';

export type CirclePackingDatum = {
  name: string;
  value?: number;
  children?: CirclePackingDatum[];
};

type CirclePackingChartProps = {
  data: CirclePackingDatum;
  height?: number | string;
  margin?: { top: number; right: number; bottom: number; left: number };
  colorMap?: Record<string, string>;
  rootColor?: string;
  tooltip?: (datum: ComputedDatum<CirclePackingDatum>) => JSX.Element;
};

const CirclePackingChart: React.FC<CirclePackingChartProps> = ({
  data,
  height = 300,
  margin = { top: 20, right: 20, bottom: 20, left: 20 },
  colorMap,
  rootColor,
  tooltip,
}) => {
  const theme = useTheme();
  const totalValue =
    data.children?.reduce((acc, cur) => acc + (cur.value || 0), 0) || 0;

  const arcLabel = (d: ComputedDatum<CirclePackingDatum>) => {
    if (!d.value || totalValue === 0) return '';
    return d.depth === 1 ? `${((d.value / totalValue) * 100).toFixed(1)}%` : '';
  };

  const defaultTooltip = (datum: ComputedDatum<CirclePackingDatum>) => {
    const percent =
      totalValue > 0 ? ((datum.value / totalValue) * 100).toFixed(1) : '0';

    return (
      <div
        style={{
          background: 'white',
          padding: '10px 14px',
          border: `2px solid ${datum.color}`,
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          color: '#333',
          fontSize: '14px',
          fontFamily: 'Arial, sans-serif',
          whiteSpace: 'nowrap',
          maxWidth: '300px',
        }}
      >
        <div style={{ marginBottom: '6px', fontWeight: 600 }}>{datum.id}</div>

        <div>
          <strong>{percent}%</strong>
        </div>
      </div>
    );
  };

  const getNodeColor = (datum: any) => {
    if (datum.depth === 0 && rootColor) return rootColor;
    return colorMap?.[datum.id as string] ?? theme.palette.divider;
  };

  return (
    <div style={{ height }}>
      <ResponsiveCirclePacking
        data={data}
        margin={margin}
        id="name"
        value="value"
        padding={4}
        enableLabels={true}
        label={arcLabel}
        labelsSkipRadius={10}
        labelTextColor={{ from: 'color', modifiers: [['darker', 2]] }}
        borderColor={{ from: 'color', modifiers: [['darker', 0.5]] }}
        tooltip={tooltip ?? defaultTooltip}
        colors={getNodeColor}
        theme={{
          labels: {
            text: {
              fontWeight: 700,
              fontSize: 12,
            },
          },
        }}
      />
    </div>
  );
};

export default CirclePackingChart;
