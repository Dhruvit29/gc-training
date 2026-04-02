import {
  Box,
  Divider,
  Paper,
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import InfoIcon from '@mui/icons-material/InfoTwoTone';
import {
  StyledTableCell,
  StyledTableRow,
} from '../../../../common/util/tableUtils';
import { useEffect, useState } from 'react';
import { fetchUserAttendance } from '../../../../api/attendance/attendanceApi';
import { UserAttendance } from '../../../../common/types/types';
import GcTooltip from '../../../../common/components/Tooltip';

const GradeDetails = ({ gr }) => {
  const [userAttendance, setUserAttendance] = useState<UserAttendance[]>([]);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchUserAttendance(gr.teamId, gr.user.userId);
        setUserAttendance(data);
      } catch (error) {
        console.error('Error fetching user attendance:', error);
      }
    };

    fetchData();
  }, []);

  const fallClassNum = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  const springClassNum = [
    16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30,
  ];

  const testsInfo = () => {
    return (
      <>
        <Typography variant="subtitle2">Weightage: </Typography>
        <Typography variant="caption">
          {'Quiz => 10'} <br />
          {'Oral => 5'} <br />
          {'Written => 15'}
          <br />
          <br />
        </Typography>
        <Typography variant="subtitle2">Calculation: </Typography>
        <Typography variant="caption">
          <em>{'(Total Quiz) / 4 + Oral / 2 + Written / 2'}</em>
        </Typography>
      </>
    );
  };

  const attendanceInfo = () => {
    return (
      <>
        <Typography variant="subtitle2">Weightage: </Typography>
        <Typography variant="caption">
          {'Attendance => 10'} <br />
          <br />
        </Typography>
        <Typography variant="subtitle2">Calculation: </Typography>
        <Typography variant="caption">
          <em>{'(Total Attendance) * 10 / 15'}</em>
        </Typography>
      </>
    );
  };

  const hwInfo = () => {
    return (
      <>
        <Typography variant="subtitle2">Weightage: </Typography>
        <Typography variant="caption">
          {'Homework => 10'} <br />
          <br />
        </Typography>
        <Typography variant="subtitle2">Calculation: </Typography>
        <Typography variant="caption">
          <em>{'(Total Homeowrk) / 5'}</em>
        </Typography>
      </>
    );
  };

  return (
    <>
      <Box sx={{ overflowX: 'auto' }}>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 450 }} size="small" aria-label="a dense table">
          <TableHead>
            <TableRow>
              <StyledTableCell align="center" colSpan={2}>
                <Typography variant="subtitle1" style={{ fontWeight: 'bold' }}>
                  CLASS 2025-2026
                </Typography>
              </StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <StyledTableRow
              key={gr.user.bkId + '-overall'}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <StyledTableCell align="center">
                <Box component="span" sx={{ fontWeight: 'bold' }}>BKID: </Box>
                {gr.user.bkId}
              </StyledTableCell>
              <StyledTableCell align="center">
                <Box component="span" sx={{ fontWeight: 'bold' }}>Center: </Box>
                {gr.center.centerName}
              </StyledTableCell>
            </StyledTableRow>
            <StyledTableRow
              key={gr.user.bkId + '-overall'}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <StyledTableCell align="center">
                <Box component="span" sx={{ fontWeight: 'bold' }}>Level: </Box>
                {gr.level}
              </StyledTableCell>
              <StyledTableCell align="center">
                <Box component="span" sx={{ fontWeight: 'bold' }}>Overall: </Box>
                {(gr.grades.fallTotal + gr.grades.springTotal) / 2 + ' %'}
              </StyledTableCell>
            </StyledTableRow>
          </TableBody>
        </Table>
      </TableContainer>
      </Box>
      <Typography variant="subtitle1" gutterBottom sx={{ textAlign: 'center' }}>
        ATTENDANCE
      </Typography>
      <Box sx={{ overflowX: 'auto' }}>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 450 }} size="small" aria-label="a dense table">
          <TableHead>
            <TableRow>
              <StyledTableCell>
                Term/Class #
                <GcTooltip title={attendanceInfo()} placement="right-start">
                  <InfoIcon color="primary" fontSize="small" />
                </GcTooltip>
              </StyledTableCell>
              <StyledTableCell>1</StyledTableCell>
              <StyledTableCell>2</StyledTableCell>
              <StyledTableCell>3</StyledTableCell>
              <StyledTableCell>4</StyledTableCell>
              <StyledTableCell>5</StyledTableCell>
              <StyledTableCell>6</StyledTableCell>
              <StyledTableCell>7</StyledTableCell>
              <StyledTableCell>8</StyledTableCell>
              <StyledTableCell>9</StyledTableCell>
              <StyledTableCell>10</StyledTableCell>
              <StyledTableCell>11</StyledTableCell>
              <StyledTableCell>12</StyledTableCell>
              <StyledTableCell>13</StyledTableCell>
              <StyledTableCell>14</StyledTableCell>
              <StyledTableCell>15</StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <StyledTableRow
              key={gr.user.bkId + '-fallTermAttendance'}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <StyledTableCell component="th" scope="row">
                {'FALL   (' +
                  Math.ceil((gr.grades.fallAttendance * 10) / 15) +
                  '/10)'}
              </StyledTableCell>
              {fallClassNum?.map((idx) => {
                const classAttendnace = userAttendance.find(
                  (ua) => ua.classNum === idx
                );
                return (
                  <StyledTableCell
                    align="center"
                    sx={{
                      backgroundColor:
                        classAttendnace?.isPresent === 1
                          ? '#80ff80'
                          : classAttendnace?.isPresent === 2
                            ? '#ff8080'
                            : undefined,
                    }}
                  >
                    {classAttendnace?.isPresent === 1
                      ? 'P'
                      : classAttendnace?.isPresent === 2
                        ? 'A'
                        : '-'}
                  </StyledTableCell>
                );
              })}
            </StyledTableRow>
            <StyledTableRow
              key={gr.user.bkId + '-springTermAttendance'}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <StyledTableCell component="th" scope="row">
                {'SPRING (' +
                  Math.ceil((gr.grades.springAttendance * 10) / 15) +
                  '/10)'}
              </StyledTableCell>
              {springClassNum?.map((idx) => {
                const classAttendnace = userAttendance.find(
                  (ua) => ua.classNum === idx
                );
                return (
                  <StyledTableCell
                    align="center"
                    sx={{
                      backgroundColor:
                        classAttendnace?.isPresent === 1
                          ? '#80ff80'
                          : classAttendnace?.isPresent === 2
                            ? '#ff8080'
                            : undefined,
                    }}
                  >
                    {classAttendnace?.isPresent === 1
                      ? 'P'
                      : classAttendnace?.isPresent === 2
                        ? 'A'
                        : '-'}
                  </StyledTableCell>
                );
              })}
            </StyledTableRow>
          </TableBody>
        </Table>
      </TableContainer>
      </Box>
      <Divider variant="fullWidth" />
      <Typography variant="subtitle1" gutterBottom sx={{ textAlign: 'center' }}>
        HOMEWORK
      </Typography>
      <Box sx={{ overflowX: 'auto' }}>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 450 }} size="small" aria-label="a dense table">
          <TableHead>
            <TableRow>
              <StyledTableCell>
                Term/HW
                <GcTooltip title={hwInfo()} placement="right-start">
                  <InfoIcon color="primary" fontSize="small" />
                </GcTooltip>
              </StyledTableCell>
              <StyledTableCell align="center">
                HW-Class
                <br />
                (1-3)
              </StyledTableCell>
              <StyledTableCell align="center">
                HW-Class
                <br />
                (4-6)
              </StyledTableCell>
              <StyledTableCell align="center">
                HW-Class
                <br />
                (7-9)
              </StyledTableCell>
              <StyledTableCell align="center">
                HW-Class
                <br />
                (10-12)
              </StyledTableCell>
              <StyledTableCell align="center">
                HW-Class
                <br />
                (13-Remaining HW)
              </StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <StyledTableRow
              key={gr.user.bkId + '-fallTermHW'}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <StyledTableCell component="th" scope="row">
                {'FALL   (' + gr.grades.fallHwTotal + '/10)'}
              </StyledTableCell>
              {gr.grades.fallHw.map((h, index) => (
                <StyledTableCell align="center">{h.points}</StyledTableCell>
              ))}
            </StyledTableRow>
            <StyledTableRow
              key={gr.user.bkId + '-springTermHW'}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <StyledTableCell component="th" scope="row">
                {'SPRING (' + gr.grades.springHwTotal + '/10)'}
              </StyledTableCell>
              {gr.grades.springHw.map((h, index) => (
                <StyledTableCell align="center">{h.points}</StyledTableCell>
              ))}
            </StyledTableRow>
          </TableBody>
        </Table>
      </TableContainer>
      </Box>
      <Divider variant="fullWidth" />
      <Typography variant="subtitle1" gutterBottom sx={{ textAlign: 'center' }}>
        TESTS
      </Typography>
      <Box sx={{ overflowX: 'auto' }}>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 450 }} size="small" aria-label="a dense table">
          <TableHead>
            <TableRow>
              <StyledTableCell>
                Term/Test
                <GcTooltip title={testsInfo()} placement="right-start">
                  <InfoIcon color="primary" fontSize="small" />
                </GcTooltip>
              </StyledTableCell>
              <StyledTableCell align="center" colSpan={4}>
                Test
              </StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <StyledTableRow
              key={gr.user.bkId + '-fallTermTests'}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <StyledTableCell rowSpan={2}>
                {'FALL   (' +
                  ((gr.grades.quiz1 + gr.grades.quiz2) / 4 +
                    gr.grades.fallOral / 2 +
                    gr.grades.fallWritten / 2) +
                  '/30)'}
              </StyledTableCell>
              <StyledTableCell align="center">Quiz 1</StyledTableCell>
              <StyledTableCell align="center">
                {gr.grades.quiz1}
              </StyledTableCell>
              <StyledTableCell align="center">Quiz 2</StyledTableCell>
              <StyledTableCell align="center">
                {gr.grades.quiz2}
              </StyledTableCell>
            </StyledTableRow>
            <StyledTableRow
              key={gr.user.bkId + '-fallTermTests'}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <StyledTableCell align="center">Oral</StyledTableCell>
              <StyledTableCell align="center">
                {gr.grades.fallOral}
              </StyledTableCell>
              <StyledTableCell align="center">Written</StyledTableCell>
              <StyledTableCell align="center">
                {gr.grades.fallWritten}
              </StyledTableCell>
            </StyledTableRow>
            <StyledTableRow
              key={gr.user.bkId + '-springTermTests'}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <StyledTableCell rowSpan={2}>
                {'SPRING (' +
                  ((gr.grades.quiz3 + gr.grades.quiz4) / 4 +
                    gr.grades.springOral / 2 +
                    gr.grades.springWritten / 2) +
                  '/30)'}
              </StyledTableCell>
              <StyledTableCell align="center">Quiz 3</StyledTableCell>
              <StyledTableCell align="center">
                {gr.grades.quiz3}
              </StyledTableCell>
              <StyledTableCell align="center">Quiz 4</StyledTableCell>
              <StyledTableCell align="center">
                {gr.grades.quiz4}
              </StyledTableCell>
            </StyledTableRow>
            <StyledTableRow
              key={gr.user.bkId + '-springTermTests'}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <StyledTableCell align="center">Oral</StyledTableCell>
              <StyledTableCell align="center">
                {gr.grades.springOral}
              </StyledTableCell>
              <StyledTableCell align="center">Written</StyledTableCell>
              <StyledTableCell align="center">
                {gr.grades.springWritten}
              </StyledTableCell>
            </StyledTableRow>
          </TableBody>
        </Table>
      </TableContainer>
      </Box>
    </>
  );
};

export default GradeDetails;
