import { Box, Typography } from '@mui/material';
import QuickAccessTile, { QuickAccessTileProps } from './QuickAccessTile';

interface QuickAccessPanelProps {
  tiles: QuickAccessTileProps[];
  title?: string;
}

const QuickAccessPanel = ({ tiles, title = 'Quick Access' }: QuickAccessPanelProps) => (
  <Box>
    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
      {title}
    </Typography>
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        gap: 1.5,
        overflowX: 'auto',
        pb: 0.5,
        // Hide scrollbar on WebKit while keeping functionality
        '&::-webkit-scrollbar': { height: 4 },
        '&::-webkit-scrollbar-thumb': {
          backgroundColor: 'divider',
          borderRadius: 2,
        },
      }}
    >
      {tiles.map((tile) => (
        <QuickAccessTile key={tile.label} {...tile} />
      ))}
    </Box>
  </Box>
);

export default QuickAccessPanel;
