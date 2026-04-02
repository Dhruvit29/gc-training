import {
  Box,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';

import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { useMemo, useState } from 'react';
import {
  StyledTableCell,
  StyledTableRow,
} from '../../../../common/util/tableUtils';
import { alpha } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import DetailsIcon from '@mui/icons-material/DetailsTwoTone';
import PdfIcon from '@mui/icons-material/PictureAsPdfTwoTone';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import GradeDetails from '../GradeDetails';
import { GcDialog } from '../../../../common/util/dialogUtil';
import { generateGradeReport } from '../../../../api/reports/gradingApi';
import {
  CERTIFICATE,
  FINAL,
  INDIVIDUAL, MIDTERM,
} from '../../../../api/reports/constants';
import { Document, Page, pdfjs } from 'react-pdf';
import GcTooltip from '../../../../common/components/Tooltip';
import { useSelector } from 'react-redux';
import { selectSettingByName } from '../../../../redux/appSettingsSlice';
import { StudentGrades } from '../../../../common/types/types';

pdfjs.GlobalWorkerOptions.workerSrc =
  '//unpkg.com/pdfjs-dist@4.8.69/build/pdf.worker.min.mjs';

const GradeAccordion = ({ gr }: { gr: StudentGrades }) => {

  const theme = useTheme();

  const enableMidtermPdf = useSelector(selectSettingByName('enable-midterm-pdf'));
  const enableFinalPdf = useSelector(selectSettingByName('enable-final-pdf'));
  const enableCertificate = useSelector(selectSettingByName('enable-certificate'));
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const [term, setTerm] = useState('');
  const [pdfData, setPdfData] = useState<Uint8Array | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false);
  const [gradeDetailsDialogOpen, setGradeDetailsDialogOpen] = useState(false);
  const [pdfReportType, setPdfReportType] = useState('');

  const handleDiaglogOpen = () => {
    setGradeDetailsDialogOpen(true);
    setAnchorEl(null);
  };
  const handleDialogClose = () => {
    setGradeDetailsDialogOpen(false);
  };

  const handleTermReportClick = async (reportType: string, term: string) => {
    console.log('click');
    const response = await generateGradeReport(
      gr.teamId,
      reportType,
      term,
      gr.user.userId
    );
    const data = new Uint8Array(response.data);
    setTerm('');
    setAnchorEl(null);
    setPdfData(data);
    setPdfReportType(reportType);
    setPdfDialogOpen(true);
  };

  const memorizedPdfData = useMemo(() => {
    return pdfData ? { data: pdfData } : null;
  }, [pdfData]);

  const onLoadSuccess = ({ numPages }) => {
    setTotalPages(numPages);
    console.log('Loaded PDF with', numPages, 'pages');
  };

  const handlePdfDialogClose = () => {
    setPdfDialogOpen(false);
    setPdfReportType('');
  };

  const handleDownload = async () => {
    const response = await generateGradeReport(
      gr.teamId,
      pdfReportType,
      term,
      gr.user.userId
    );
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    if (pdfReportType === INDIVIDUAL) {
      a.download = `${gr.team}_${gr.user.displayName}_${gr.user.bkId}.pdf`;
    }
    if (pdfReportType === CERTIFICATE) {
      a.download = `${gr.user.displayName}_${gr.user.bkId}-Certificate_2024-2025.pdf`;
    }
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const overallGrade = (gr.grades.fallTotal + gr.grades.springTotal) / 2;
  return (
    <>
      <Paper
        elevation={3}
        sx={{
          alignItems: 'center',
          p: '3px',
          border: `1px solid ${theme.palette.primary.light}`,
          '&:hover': { border: `1px solid ${theme.palette.primary.main}`, cursor: 'pointer' },
        }}
      >
        <GcDialog
          aria-labelledby="grade-deatils-dialog"
          onClose={handleDialogClose}
          open={gradeDetailsDialogOpen}
          fullScreen={isMobile}
          sx={{ '& .MuiPaper-root': { maxWidth: '100%' } }}
        >
          <DialogTitle sx={{ m: 0, p: 2 }} id="customized-dialog-title">
            {gr.user.displayName}
          </DialogTitle>
          <IconButton
            aria-label="close"
            onClick={handleDialogClose}
            sx={(theme) => ({
              position: 'absolute',
              right: 8,
              top: 8,
              color: theme.palette.grey[500],
            })}
          >
            <CloseIcon />
          </IconButton>
          <DialogContent dividers>
            <GradeDetails gr={gr} />
          </DialogContent>
        </GcDialog>
        {/* ---------------------------------------------------------------- */}
        {/* Accordion row                                                    */}
        {/* sm+: [chevron | name | chips | menu]  (single line)             */}
        {/* xs:  [chevron | name | menu] then chips on second line          */}
        {/* ---------------------------------------------------------------- */}
        <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>

            {/* Expand toggle + student name */}
            <IconButton
              onClick={() => setIsCollapsed(!isCollapsed)}
              sx={{
                flexShrink: 0,
                transform: isCollapsed ? 'rotate(0deg)' : 'rotate(180deg)',
                transition: 'transform .2s ease-out',
              }}
            >
              <KeyboardArrowDownIcon />
            </IconButton>
            <Typography variant="subtitle1" noWrap sx={{ flex: 1, minWidth: 0 }}>
              {gr.user.displayName}
            </Typography>

            {/* Grade chips — desktop only (sm+) */}
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, flexShrink: 0, mx: 1 }}>
              <Stack direction="row" spacing={1}>
                <Chip
                  label={`Fall: ${gr.grades.fallTotal}%`}
                  size="small"
                  variant="outlined"
                  sx={{
                    color: theme.palette.status?.presentMain && gr.grades.fallTotal >= 60 ? theme.palette.status.presentMain : theme.palette.status?.absentMain,
                    borderColor: gr.grades.fallTotal >= 60 ? theme.palette.status?.presentMain : theme.palette.status?.absentMain,
                  }}
                />
                <Chip
                  label={`Spring: ${gr.grades.springTotal}%`}
                  size="small"
                  variant="outlined"
                  sx={{
                    color: gr.grades.springTotal >= 60 ? theme.palette.status?.presentMain : theme.palette.status?.absentMain,
                    borderColor: gr.grades.springTotal >= 60 ? theme.palette.status?.presentMain : theme.palette.status?.absentMain,
                  }}
                />
                <Chip
                  label={`Overall: ${overallGrade}%`}
                  size="small"
                  variant="filled"
                  sx={{
                    color: overallGrade >= 60 ? theme.palette.status?.presentMain : theme.palette.status?.absentMain,
                    backgroundColor: overallGrade >= 60 ? theme.palette.status?.presentBg : theme.palette.status?.absentBg,
                    fontWeight: 700,
                  }}
                />
              </Stack>
            </Box>

            {/* Actions menu */}
            <Box sx={{ flexShrink: 0 }}>
            <IconButton
              aria-label="more"
              id="more-button"
              aria-controls={open ? 'more-menu' : undefined}
              aria-expanded={open ? 'true' : undefined}
              aria-haspopup="true"
              onClick={handleClick}
            >
              <MoreVertIcon />
            </IconButton>
            <Menu
              id="more-menu"
              anchorEl={anchorEl}
              open={open}
              onClose={handleClose}
              slotProps={{
                paper: {
                  style: {
                    width: '25ch',
                  },
                },
              }}
            >
              <MenuItem
                key="detailed-view-option"
                onClick={handleDiaglogOpen}
                sx={{
                  '& .MuiSvgIcon-root': { fontSize: 18, color: (t) => t.palette.tertiary?.main || t.palette.text.secondary, mr: 1.5 },
                  '&:active': { bgcolor: (t) => alpha(t.palette.primary.main, t.palette.action.selectedOpacity) },
                }}
              >
                <DetailsIcon />
                Grade Details
              </MenuItem>
              {enableMidtermPdf?.settingsValue === 'Y' && (
                <MenuItem
                  key="fall-pdf-view-option"
                  onClick={() => {
                    setTerm(MIDTERM);
                    handleTermReportClick(INDIVIDUAL, MIDTERM);
                  }}
                  sx={{
                    '& .MuiSvgIcon-root': { fontSize: 18, color: (t) => t.palette.tertiary?.main || t.palette.text.secondary, mr: 1.5 },
                    '&:active': { bgcolor: (t) => alpha(t.palette.primary.main, t.palette.action.selectedOpacity) },
                  }}
                >
                  <PdfIcon />
                  Fall-term Report
                </MenuItem>
              )}
              {enableFinalPdf?.settingsValue === 'Y' && (
                <MenuItem
                  key="final-pdf-view-option"
                  onClick={() => {
                    setTerm(FINAL);
                    handleTermReportClick(INDIVIDUAL, FINAL);
                  }}
                  sx={{
                    '& .MuiSvgIcon-root': { fontSize: 18, color: (t) => t.palette.tertiary?.main || t.palette.text.secondary, mr: 1.5 },
                    '&:active': { bgcolor: (t) => alpha(t.palette.primary.main, t.palette.action.selectedOpacity) },
                  }}
                >
                  <PdfIcon />
                  Final Report
                </MenuItem>
              )}
              {enableCertificate?.settingsValue === 'Y' && overallGrade >= 60 && (
                <MenuItem
                  key="certificate-view-option"
                  onClick={() => {
                    setTerm(FINAL);
                    handleTermReportClick(CERTIFICATE, FINAL);
                  }}
                  sx={{
                    '& .MuiSvgIcon-root': { fontSize: 18, color: (t) => t.palette.tertiary?.main || t.palette.text.secondary, mr: 1.5 },
                    '&:active': { bgcolor: (t) => alpha(t.palette.primary.main, t.palette.action.selectedOpacity) },
                  }}
                >
                  <PdfIcon />
                  Certificate
                </MenuItem>
              )}
            </Menu>
            </Box> {/* end actions box */}

          </Box> {/* end inner row */}

          {/* Grade chips — mobile only (xs) */}
           <Box sx={{ display: { xs: 'flex', sm: 'none' }, pl: '48px', pb: 0.75 }}>
             <Stack direction="row" spacing={0.75}>
              <Chip
                label={`F: ${gr.grades.fallTotal}%`}
                size="small"
                variant="outlined"
                sx={{
                  color: gr.grades.fallTotal >= 60 ? theme.palette.status?.presentMain : theme.palette.status?.absentMain,
                  borderColor: gr.grades.fallTotal >= 60 ? theme.palette.status?.presentMain : theme.palette.status?.absentMain,
                }}
              />
              <Chip
                label={`Sp: ${gr.grades.springTotal}%`}
                size="small"
                variant="outlined"
                sx={{
                  color: gr.grades.springTotal >= 60 ? theme.palette.status?.presentMain : theme.palette.status?.absentMain,
                  borderColor: gr.grades.springTotal >= 60 ? theme.palette.status?.presentMain : theme.palette.status?.absentMain,
                }}
              />
              <Chip
                label={`All: ${overallGrade}%`}
                size="small"
                variant="filled"
                sx={{
                  color: overallGrade >= 60 ? theme.palette.status?.presentMain : theme.palette.status?.absentMain,
                  backgroundColor: overallGrade >= 60 ? theme.palette.status?.presentBg : theme.palette.status?.absentBg,
                  fontWeight: 700,
                }}
              />
             </Stack>
           </Box>

        </Box> {/* end outer column */}
      </Paper>
      <Collapse in={!isCollapsed} sx={{ textAlign: 'left' }}>
        <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 450 }} size="small" aria-label="a dense table">
            <TableHead>
              <TableRow>
                <StyledTableCell>Term</StyledTableCell>
                <StyledTableCell align="right">Attendance</StyledTableCell>
                <StyledTableCell align="right">HW</StyledTableCell>
                <StyledTableCell align="right">Quiz 1</StyledTableCell>
                <StyledTableCell align="right">Quiz 2</StyledTableCell>
                <StyledTableCell align="right">Oral</StyledTableCell>
                <StyledTableCell align="right">Written</StyledTableCell>
                <StyledTableCell align="right">Total</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <StyledTableRow
                key={gr.user.bkId + '-fallTerm'}
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
              >
                <StyledTableCell component="th" scope="row">
                  Fall
                </StyledTableCell>
                <StyledTableCell align="right">
                  {gr.grades.fallAttendance ?? 0}
                </StyledTableCell>
                <StyledTableCell align="right">
                  {gr.grades.fallHwTotal}
                </StyledTableCell>
                <StyledTableCell align="right">
                  {gr.grades.quiz1}
                </StyledTableCell>
                <StyledTableCell align="right">
                  {gr.grades.quiz2}
                </StyledTableCell>
                <StyledTableCell align="right">
                  {gr.grades.fallOral}
                </StyledTableCell>
                <StyledTableCell align="right">
                  {gr.grades.fallWritten}
                </StyledTableCell>
                <StyledTableCell align="right" sx={{ color: gr.grades.fallTotal >= 60 ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
                  {gr.grades.fallTotal}
                </StyledTableCell>
              </StyledTableRow>
              <StyledTableRow
                key={gr.user.bkId + '-springTerm'}
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
              >
                <StyledTableCell component="th" scope="row">
                  Spring
                </StyledTableCell>
                <StyledTableCell align="right">
                  {gr.grades.springAttendance ?? 0}
                </StyledTableCell>
                <StyledTableCell align="right">
                  {gr.grades.springHwTotal}
                </StyledTableCell>
                <StyledTableCell align="right">
                  {gr.grades.quiz3}
                </StyledTableCell>
                <StyledTableCell align="right">
                  {gr.grades.quiz4}
                </StyledTableCell>
                <StyledTableCell align="right">
                  {gr.grades.springOral}
                </StyledTableCell>
                <StyledTableCell align="right">
                  {gr.grades.springWritten}
                </StyledTableCell>
                <StyledTableCell align="right" sx={{ color: gr.grades.springTotal >= 60 ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
                  {gr.grades.springTotal}
                </StyledTableCell>
              </StyledTableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Collapse>
      <Divider />
      <Dialog
        open={pdfDialogOpen}
        maxWidth="lg"
        fullWidth
        fullScreen={isMobile}
        sx={{ '& .MuiDialog-paper': { minHeight: '80vh', width: '100%', display: 'flex', flexDirection: 'column' } }}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Class Report</span>
            <div>
              <GcTooltip title="Download PDF">
                <IconButton onClick={handleDownload}>
                  <DownloadIcon />
                </IconButton>
              </GcTooltip>

              <GcTooltip title="Close">
                <IconButton onClick={handlePdfDialogClose}>
                  <CloseIcon />
                </IconButton>
              </GcTooltip>
            </div>
          </Box>
        </DialogTitle>
        <DialogContent>
          {memorizedPdfData ? (
            <Document
              file={memorizedPdfData}
              onLoadSuccess={onLoadSuccess}
              onLoadError={(error) => console.error('PDF load error', error)}
            >
              <div>
                {totalPages > 0 ? (
                  [...Array(totalPages)].map((_, index) => (
                    <Page
                      key={index}
                      pageNumber={index + 1}
                      renderAnnotationLayer={false}
                      renderTextLayer={false}
                    />
                  ))
                ) : (
                  <Typography sx={{ textAlign: 'center', fontSize: '1.2rem' }}>
                    No pages available to display.
                  </Typography>
                )}
              </div>
            </Document>
          ) : (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress />
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default GradeAccordion;
