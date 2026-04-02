import { BarTooltipProps, ResponsiveBar } from '@nivo/bar';
import { useEffect, useState } from 'react';
import { useTheme } from '@mui/material/styles';

interface BarChartProps {
  chartData: any[];
  customKeys?: string[];
  customIndexBy?: string;
  customBottomLegend?: string;
  customLeftLegend?: string;
  regionAbbreviations?: Record<string, string>;
  colorMap?: Record<string, string>;
  groupMode?: 'stacked' | 'grouped';
  onBarClick?: (indexValue: any, keyValue: any) => void;
  tooltip?: (
    props: BarTooltipProps<any> & { data: any[] }
  ) => React.ReactElement | null;
  label?: (props: {
    id: string | number;
    value: number | string;
    indexValue: string | number;
    data: any[];
  }) => string;
}

const BarChart: React.FC<BarChartProps> = ({
  chartData,
  customKeys,
  customIndexBy,
  customBottomLegend,
  customLeftLegend,
  regionAbbreviations,
  colorMap = {},
  groupMode = 'stacked',
  onBarClick,
  tooltip,
  label,
}) => {
  const theme = useTheme();
  const getFontSize = (width: number) => {
    if (width < 420) return 5;
    if (width >= 420 && width < 720) return 7;
    return 10;
  };

  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 800
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fSize = getFontSize(windowWidth);

  return (
    <ResponsiveBar
      data={chartData}
      keys={customKeys}
      indexBy={customIndexBy}
      groupMode={groupMode}
      margin={{ top: 50, right: 100, bottom: 50, left: 60 }}
      padding={0.2}
      colors={({ id }) => colorMap[id as string] || theme.palette.divider}
      valueScale={{ type: 'linear' }}
      indexScale={{ type: 'band', round: true }}
      axisBottom={{
        legend: customBottomLegend,
        legendOffset: 35,
        legendPosition: 'middle',
        format: (value) => regionAbbreviations?.[value] || value,
      }}
      axisLeft={{
        legend: customLeftLegend,
        legendOffset: -40,
        legendPosition: 'middle',
      }}
      label={
        label
          ? (barLabelProps) => {
              const safeValue =
                barLabelProps.value === null ? 0 : barLabelProps.value;
              return label({
                ...barLabelProps,
                value: safeValue,
                data: chartData,
              });
            }
          : undefined
      }
      labelSkipWidth={12}
      labelSkipHeight={12}
      legends={[
        {
          dataFrom: 'keys',
          anchor: 'bottom-right',
          direction: 'column',
          translateX: 120,
          itemsSpacing: 3,
          itemWidth: 100,
          itemHeight: 16,
          symbolSize: 12,
        },
      ]}
      theme={{
        labels: {
          text: {
            fontSize: fSize,
            fill: theme.palette.text.primary,
            fontWeight: 700,
          },
        },
      }}
      onClick={({ id, indexValue }) => {
        if (onBarClick) {
          onBarClick(indexValue, id);
        }
      }}
      tooltip={
        tooltip
          ? (barProps) => tooltip({ ...barProps, data: chartData })
          : undefined
      }
    />
  );
};

export default BarChart;
