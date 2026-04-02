import React from 'react';
import { ResponsiveLine, PointTooltipProps } from '@nivo/line';
import { useTheme } from '@mui/material/styles';

export type LineChartDatum = {
  x: string | number;
  y: number;
};

export type LineChartSeries = {
  id: string;
  color?: string;
  data: LineChartDatum[];
};

type LineChartProps = {
  data: LineChartSeries[];
  years: (string | number)[];
  onPointClick?: (point: any) => void;
};

const LineChart: React.FC<LineChartProps> = ({ data, years, onPointClick }) => {
  const theme = useTheme();
  return (
    <div style={{ height: 400 }}>
      <ResponsiveLine
        data={data}
        margin={{ top: 50, right: 200, bottom: 50, left: 70 }}
        xScale={{ type: 'point' }}
        yScale={{
          type: 'linear',
          min: 'auto',
          max: 'auto',
          stacked: false,
          reverse: false,
        }}
        axisTop={null}
        axisRight={null}
        axisBottom={{
          tickSize: 5,
          tickPadding: 5,
          tickRotation: 0,
          legend: 'Year',
          legendOffset: 36,
          legendPosition: 'middle',
          tickValues: years.map(String),
        }}
        axisLeft={{
          tickSize: 5,
          tickPadding: 5,
          tickRotation: 0,
          legend: 'Passed Count',
          legendOffset: -50,
          legendPosition: 'middle',
        }}
        colors={(d) => d.color || theme.palette.divider}
        pointSize={10}
        pointColor={(ctx) => ctx.point?.seriesColor ?? theme.palette.text.primary}
        pointBorderWidth={2}
        enableTouchCrosshair={true}
        pointLabelYOffset={-12}
        useMesh={true}
        onClick={onPointClick}
        tooltip={({ point }: PointTooltipProps<LineChartSeries>) => (
          <div
            style={{
              background: theme.palette.background.paper,
              padding: '10px 14px',
              border: `2px solid ${point.seriesColor}`,
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              color: theme.palette.text.primary,
              fontSize: '14px',
              fontFamily: 'Arial, sans-serif',
              minWidth: '10vw',
            }}
          >
            <div style={{ marginBottom: '6px', fontWeight: 600 }}>
              {point.seriesId}
            </div>
            Year: {point.data.x}
            <br />
            Passed: {point.data.y}
          </div>
        )}
        legends={[
          {
            anchor: 'bottom-right',
            direction: 'column',
            justify: false,
            translateX: 150,
            translateY: 0,
            itemsSpacing: 6,
            itemDirection: 'left-to-right',
            itemWidth: 120,
            itemHeight: 20,
            itemOpacity: 0.75,
            symbolSize: 12,
            symbolShape: 'circle',
            symbolBorderColor: 'rgba(0, 0, 0, .5)',
            toggleSerie: true,
          },
        ]}
      />
    </div>
  );
};

export default LineChart;
