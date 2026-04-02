import { Box, Card, CardActionArea, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { AppPath } from '../../../router/paths';

export interface QuickAccessTileProps {
  label: string;
  icon: React.ReactNode;
  /** Internal React Router path */
  to?: AppPath;
  /** External URL — opens in a new tab */
  external?: string;
}

const QuickAccessTile = ({ label, icon, to, external }: QuickAccessTileProps) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (external) {
      window.open(external, '_blank', 'noopener,noreferrer');
    } else if (to) {
      navigate(to);
    }
  };

  return (
    <Card
      elevation={1}
      sx={{
        flexShrink: 0,
        width: 88,
        borderRadius: 2,
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        '&:hover': { transform: 'scale(1.06)', boxShadow: 4 },
      }}
    >
      <CardActionArea
        onClick={handleClick}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 72,
          gap: 0.5,
          py: 1.5,
          px: 1,
        }}
      >
        <Box sx={{ color: 'primary.main', display: 'flex' }}>{icon}</Box>
        <Typography
          variant="caption"
          fontWeight={500}
          textAlign="center"
          lineHeight={1.2}
        >
          {label}
        </Typography>
      </CardActionArea>
    </Card>
  );
};

export default QuickAccessTile;
