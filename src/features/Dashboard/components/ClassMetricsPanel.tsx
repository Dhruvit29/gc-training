import { Box, Card, CardContent, Grid2, Typography } from '@mui/material';
import Speedometer from '../../../common/components/Speedometer';

interface ClassInfo {
  centerName?: string;
  className?: string;
  registeredStudents?: number;
  karyakar?: string;
  gc?: string;
}

interface ClassMetricsPanelProps {
  classInfo?: ClassInfo;
  attendancePercent: number;
  avgScorePercent: number;
  examPending: number;
}

const ClassMetricsPanel = ({
  classInfo,
  attendancePercent,
  avgScorePercent,
  examPending,
}: ClassMetricsPanelProps) => (
  <Card sx={{ p: 1 }}>
    <Grid2 container spacing={2} alignItems="center" justifyContent="center">
      {classInfo && (
        <Grid2
          size={{ xs: 12, md: 5 }}
          sx={{
            borderRight: { xs: 'none', md: '1px solid #ccc' },
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <CardContent>
            <Box
              display="grid"
              gridTemplateColumns="max-content 10px auto"
              rowGap={0.5}
              alignItems="center"
            >
              {classInfo.centerName !== undefined && (
                <>
                  <Box textAlign="right" fontWeight="bold">Center</Box>
                  <Box>:</Box>
                  <Box>{classInfo.centerName}</Box>
                </>
              )}
              {classInfo.className !== undefined && (
                <>
                  <Box textAlign="right" fontWeight="bold">Class</Box>
                  <Box>:</Box>
                  <Box>{classInfo.className}</Box>
                </>
              )}
              {classInfo.registeredStudents !== undefined && (
                <>
                  <Box textAlign="right" fontWeight="bold">Registered students</Box>
                  <Box>:</Box>
                  <Box>{classInfo.registeredStudents}</Box>
                </>
              )}
              {classInfo.karyakar !== undefined && (
                <>
                  <Box textAlign="right" fontWeight="bold">Karyakar</Box>
                  <Box>:</Box>
                  <Box>{classInfo.karyakar}</Box>
                </>
              )}
              {classInfo.gc !== undefined && (
                <>
                  <Box textAlign="right" fontWeight="bold">GC</Box>
                  <Box>:</Box>
                  <Box>{classInfo.gc}</Box>
                </>
              )}
            </Box>
          </CardContent>
        </Grid2>
      )}

      <Grid2
        size={{ xs: 6, md: classInfo ? 2.5 : 4 }}
        sx={{ display: 'flex', justifyContent: 'center' }}
      >
        <Speedometer label="Attendance" value={attendancePercent} />
      </Grid2>

      <Grid2
        size={{ xs: 6, md: classInfo ? 2.5 : 4 }}
        sx={{ display: 'flex', justifyContent: 'center' }}
      >
        <Speedometer label="Avg Score" value={avgScorePercent} />
      </Grid2>

      <Grid2
        size={{ xs: 12, md: classInfo ? 2 : 4 }}
        sx={{ display: 'flex', justifyContent: 'center' }}
      >
        <CardContent sx={{ textAlign: 'center' }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              bgcolor: 'warning.main',
              color: 'warning.contrastText',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 'bold',
              mx: 'auto',
            }}
          >
            {examPending}
          </Box>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            Exam Pending
          </Typography>
        </CardContent>
      </Grid2>
    </Grid2>
  </Card>
);

export default ClassMetricsPanel;
