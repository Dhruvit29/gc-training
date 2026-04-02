import { Box, Card, CardActionArea, CardContent, Skeleton, Typography } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { useNavigate } from 'react-router-dom';
import theme from '../../../app/theme';

type AccentColor = 'primary' | 'warning' | 'success' | 'error';

const ACCENT_COLORS: Record<AccentColor, string> = {
  primary: theme.palette.primary.main,
  warning: theme.palette.warning.main,
  success: theme.palette.success.main,
  error: theme.palette.error.main,
};

export interface KpiCardProps {
  label: string;
  value: string | number;
  accentColor?: AccentColor;
  /** Optional trend: positive = up, negative = down */
  trend?: { value: number; label?: string };
  /** React Router path to navigate to on click */
  to?: string;
  /** Optional router state passed to the target page */
  state?: Record<string, unknown>;
  loading?: boolean;
}

const KpiCard = ({
  label,
  value,
  accentColor = 'primary',
  trend,
  to,
  state,
  loading = false,
}: KpiCardProps) => {
  const navigate = useNavigate();
  const accent = ACCENT_COLORS[accentColor];

  const content = (
    <CardContent sx={{ pb: '12px !important' }}>
      {loading ? (
        <>
          <Skeleton variant="text" width="60%" height={48} />
          <Skeleton variant="text" width="80%" />
        </>
      ) : (
        <>
          <Typography
            variant="h4"
            fontWeight={700}
            lineHeight={1.1}
            sx={{ mb: 0.5 }}
          >
            {value}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
          {trend !== undefined && (
            <Box display="flex" alignItems="center" gap={0.5} mt={0.75}>
              {trend.value >= 0 ? (
                <TrendingUpIcon fontSize="small" sx={{ color: theme.palette.success.main }} />
              ) : (
                <TrendingDownIcon fontSize="small" sx={{ color: theme.palette.error.main }} />
              )}
              <Typography
                variant="caption"
                color={trend.value >= 0 ? 'success.main' : 'error.main'}
              >
                {trend.value >= 0 ? '+' : ''}{trend.value}
                {trend.label ? ` ${trend.label}` : ''}
              </Typography>
            </Box>
          )}
        </>
      )}
    </CardContent>
  );

  return (
    <Card
      elevation={2}
      sx={{
        borderLeft: `4px solid ${accent}`,
        borderRadius: 2,
        width: '100%',
        transition: 'box-shadow 0.2s ease',
        ...(to && {
          '&:hover': { boxShadow: 6, cursor: 'pointer' },
        }),
      }}
    >
      {to ? (
        <CardActionArea
          onClick={() => navigate(to, { state })}
          sx={{ minHeight: 48 }}
        >
          {content}
        </CardActionArea>
      ) : (
        content
      )}
    </Card>
  );
};

export default KpiCard;
